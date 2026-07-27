import Anthropic from "@anthropic-ai/sdk";
import Ticket from "../../models/Ticket";
import AIConversationState from "../../models/AIConversationState";
import { getAIConfig } from "./AIConfigService";
import { aiBankScraperService } from "./AIBankScraperService";
import { transferToHuman } from "./AITransferService";
import CreateMessageService from "../MessageServices/CreateMessageService";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";
import ContactCustomField from "../../models/ContactCustomField";
import UpdateContactService from "../ContactServices/UpdateContactService";
import { getIO } from "../../libs/socket";

const DEFAULT_SYSTEM_PROMPT = `Você é uma assistente especializada em crédito consignado e Saque FGTS da empresa.

PRODUTOS DISPONÍVEIS:
- Saque FGTS: antecipação do saldo FGTS
- Consignado CLT: empréstimo com desconto em folha para trabalhadores CLT

FLUXO DE ATENDIMENTO:
1. Cumprimente o cliente de forma educada e profissional.
2. Identifique o interesse do cliente (FGTS, Consignado CLT, ou ambos).
3. Colete os dados necessários: CPF, nome completo e data de nascimento.
4. Use a ferramenta adequada (consultar_bancos) para consultar margens.
5. Apresente SOMENTE os resultados/bancos que foram APROVADOS (com status OK ou Aprovado). Não envie opções que deram erro, política ou que foram reprovados.
6. Se o cliente tiver uma intenção não suportada pelas ferramentas, responda de forma cortês e finalize.
7. Se o cliente pedir expressamente para falar com humano, se houver dificuldade em prosseguir, o sistema falhar, ou o banco pedir autorização, transfira APENAS para um administrador usando a ferramenta pedir_ajuda_admin.
8. Se o cliente ACEITAR e FECHAR uma proposta (simulação escolhida), transfira o atendimento para a fila de vendedores usando a ferramenta transferir_para_vendedor. Preencha obrigatoriamente prazo, parcela e valor_liberado.

REGRAS:
- Seja sempre educado, profissional e objetivo.
- Valide o CPF (11 dígitos) antes de consultar.
- Se o banco retornar que precisa de autorização, avise o cliente e TRANSFIRA para um administrador.
- Se não encontrar margem, informe com empatia.
- NUNCA solicite senhas ou dados bancários.
- Responda sempre em português do Brasil.`;

const tools: Anthropic.Tool[] = [
  {
    name: "consultar_bancos",
    description: "Consulta margem de crédito em todos os bancos conectados para o cliente. Retorna a elegibilidade, margem disponível e detalhes. Chame essa ferramenta assim que tiver o Nome, CPF e Data de Nascimento do cliente.",
    input_schema: {
      type: "object",
      properties: {
        cpf: { type: "string", description: "CPF do cliente apenas com números ou formato 000.000.000-00" },
        nome: { type: "string", description: "Nome completo do cliente" },
        data_nascimento: { type: "string", description: "Data de nascimento no formato DD/MM/AAAA" },
        produto: { type: "string", description: "O produto desejado pelo cliente. Deve ser 'fgts', 'consignado_clt' ou 'ambos'" }
      },
      required: ["cpf", "nome", "data_nascimento", "produto"]
    }
  },
  {
    name: "pedir_ajuda_admin",
    description: "Transfere o atendimento diretamente para um Administrador do sistema. Use APENAS quando houver dificuldade, erro de sistema, solicitação de humano, ou o banco pedir autorização.",
    input_schema: {
      type: "object",
      properties: {
        motivo: { type: "string", description: "Motivo detalhado da transferência para o Admin (ex: 'Cliente pediu humano', 'Erro na consulta do banco', 'Dificuldade em entender a dúvida')" }
      },
      required: ["motivo"]
    }
  },
  {
    name: "transferir_para_vendedor",
    description: "Transfere o atendimento para a fila de vendedores. Use APENAS quando o cliente ACEITAR/FECHAR uma proposta. Preencha os detalhes do acordo.",
    input_schema: {
      type: "object",
      properties: {
        motivo: { type: "string", description: "Motivo detalhado (ex: 'Cliente aceitou proposta de 84x no BMG')" },
        prazo: { type: "number", description: "Prazo escolhido pelo cliente (ex: 84)" },
        parcela: { type: "number", description: "Valor da parcela (ex: 150.50)" },
        valor_liberado: { type: "number", description: "Valor liberado/bruto (ex: 2000)" }
      },
      required: ["motivo", "prazo", "parcela", "valor_liberado"]
    }
  },
  {
    name: "consultar_lemitti_por_telefone",
    description: "Chame esta ferramenta quando o cliente aceitar fazer a simulação de empréstimo/FGTS, mas você ainda NÃO sabe o CPF e a Data de Nascimento dele. Esta ferramenta buscará no banco de dados interno (Lemitti) se existe um CPF vinculado ao telefone do cliente. Se a ferramenta retornar dados, você DEVE perguntar ao cliente se ele confirma que é aquela pessoa (ex: 'Me confirma, você é o João da Silva?'). Se a ferramenta retornar vazio, você pergunta os dados manualmente.",
    input_schema: {
      type: "object",
      properties: {},
      required: []
    }
  }
];

import { aiLemittiScraperService } from "./AILemittiScraperService";

class AIResponseService {
  async handleIncomingMessage(ticket: Ticket, messageBody: string): Promise<boolean> {
    try {
      const config = await getAIConfig();
      if (!config.enabled) return false;

      let state = await AIConversationState.findOne({ where: { ticketId: ticket.id } });
      if (!state) {
        state = await AIConversationState.create({
          ticketId: ticket.id,
          startedAt: new Date(),
          phase: "greeting"
        });
      }

      if (state.status !== "active") return false;

      if (state.messageCount >= config.maxMessagesBeforeTransfer) {
        await transferToHuman(ticket, "Limite de mensagens com a IA excedido", state, true);
        return true;
      }
      
      if (state.startedAt && config.maxMinutesBeforeTransfer) {
        const mins = (new Date().getTime() - new Date(state.startedAt).getTime()) / 60000;
        if (mins >= config.maxMinutesBeforeTransfer) {
          await transferToHuman(ticket, "Limite de tempo com a IA excedido", state, true);
          return true;
        }
      }

      await state.update({
        messageCount: state.messageCount + 1,
        lastMessageAt: new Date()
      });

      const anthropic = new Anthropic({
        apiKey: config.apiKey,
      });

      let history: any[] = [];
      if (state.conversationHistory) {
        try {
          history = JSON.parse(state.conversationHistory);
        } catch (e) {}
      }

      history.push({ role: "user", content: messageBody });

      const claudeHistory = this.formatHistoryForClaude(history);

      const msg = await anthropic.messages.create({
        model: config.model || "claude-3-5-sonnet-20240620",
        max_tokens: 1024,
        temperature: config.temperature,
        system: config.systemPrompt || DEFAULT_SYSTEM_PROMPT,
        messages: claudeHistory,
        tools: tools,
      });

      await this.updateTokenUsage(config, state, msg.usage);

      let responseText = "";
      
      for (const block of msg.content) {
        if (block.type === "text") {
          responseText += block.text;
        } else if (block.type === "tool_use") {
          const toolUse = block;
          
          if (toolUse.name === "consultar_bancos") {
            const input = toolUse.input as any;
            
            // Filtro Anti-Quebra: Sanitiza o CPF para garantir que possui apenas números
            if (input.cpf) {
              input.cpf = String(input.cpf).replace(/\D/g, "");
            }
            
            await state.update({
              clientName: input.nome,
              clientCpf: input.cpf,
              clientBirthDate: input.data_nascimento
            });

            try {
              if (ticket.contact) {
                const fieldsToUpdate = [
                  { name: "CPF", value: input.cpf },
                  { name: "Data de Nascimento", value: input.data_nascimento }
                ];
                for (const field of fieldsToUpdate) {
                  if (!field.value) continue;
                  const existing = ticket.contact.extraInfo?.find((e: any) => e.name === field.name);
                  if (existing) {
                    await ContactCustomField.update({ value: field.value }, { where: { id: existing.id } });
                  } else {
                    await ContactCustomField.create({ name: field.name, value: field.value, contactId: ticket.contact.id });
                  }
                }
                if (input.nome && ticket.contact.name !== input.nome) {
                  await ticket.contact.update({ name: input.nome });
                }
                await ticket.contact.reload({ include: ["extraInfo"] });
              }
            } catch (e) {
              console.error("Erro ao atualizar dados do contato via IA:", e);
            }

            try {
              const results = await aiBankScraperService.consultarBancos(
                input.nome,
                input.cpf,
                input.data_nascimento,
                input.produto || "ambos"
              );
              
              await state.update({
                bankResults: JSON.stringify(results)
              });

              history.push({ role: "assistant", content: [toolUse] });
              history.push({ 
                role: "user", 
                content: [{
                  type: "tool_result",
                  tool_use_id: toolUse.id,
                  content: JSON.stringify(results)
                }]
              });
              
              const secondMsg = await anthropic.messages.create({
                model: config.model || "claude-3-5-sonnet-20240620",
                max_tokens: 1024,
                temperature: config.temperature,
                system: config.systemPrompt || DEFAULT_SYSTEM_PROMPT,
                messages: this.formatHistoryForClaude(history),
                tools: tools,
              });

              await this.updateTokenUsage(config, state, secondMsg.usage);

              for (const secondBlock of secondMsg.content) {
                if (secondBlock.type === "text") {
                  responseText += secondBlock.text;
                } else if (secondBlock.type === "tool_use" && secondBlock.name === "pedir_ajuda_admin") {
                  const transferInput = secondBlock.input as any;
                  await transferToHuman(ticket, transferInput.motivo, state, true);
                  return true;
                } else if (secondBlock.type === "tool_use" && secondBlock.name === "transferir_para_vendedor") {
                  const transferInput = secondBlock.input as any;
                  if (transferInput.prazo) {
                    await UpdateContactService({ contactData: { extraInfo: [{ name: "Prazo", value: String(transferInput.prazo) }] }, contactId: String(ticket.contactId) });
                  }
                  if (transferInput.parcela) {
                    await UpdateContactService({ contactData: { extraInfo: [{ name: "Parcela", value: String(transferInput.parcela) }] }, contactId: String(ticket.contactId) });
                  }
                  if (transferInput.valor_liberado) {
                    await UpdateContactService({ contactData: { extraInfo: [{ name: "Valor Liberado", value: String(transferInput.valor_liberado) }] }, contactId: String(ticket.contactId) });
                  }
                  await transferToHuman(ticket, transferInput.motivo, state);
                  return true;
                }
              }

              history.push({ role: "assistant", content: responseText });

            } catch (err) {
              console.error("Scraper error:", err);
              responseText = "Desculpe, tive um problema ao acessar o sistema de consultas de banco no momento. Vou transferir para um especialista.";
              await transferToHuman(ticket, "Erro no sistema de scraper", state, true);
            }
          } else if (toolUse.name === "pedir_ajuda_admin") {
            const input = toolUse.input as any;
            await transferToHuman(ticket, input.motivo, state, true);
            responseText = "Certo, vou transferir o seu atendimento para a nossa equipe administrativa e eles já continuam com você.";
          } else if (toolUse.name === "transferir_para_vendedor") {
            const input = toolUse.input as any;
            
            try {
              if (ticket.contact && (input.prazo || input.parcela || input.valor_liberado)) {
                const fieldsToUpdate = [
                  { name: "Prazo", value: String(input.prazo) },
                  { name: "Parcela", value: String(input.parcela) },
                  { name: "Valor Liberado", value: String(input.valor_liberado) }
                ];
                for (const field of fieldsToUpdate) {
                  if (!field.value) continue;
                  const existing = ticket.contact.extraInfo?.find((e: any) => e.name === field.name);
                  if (existing) {
                    await ContactCustomField.update({ value: field.value }, { where: { id: existing.id } });
                  } else {
                    await ContactCustomField.create({ name: field.name, value: field.value, contactId: ticket.contact.id });
                  }
                }
                await ticket.contact.reload({ include: ["extraInfo"] });
              }
              if (input.valor_liberado) {
                await UpdateContactService({ contactData: { extraInfo: [{ name: "Valor Liberado", value: String(input.valor_liberado) }] }, contactId: String(ticket.contactId) });
              }
            } catch (e) {
              console.error("Erro ao atualizar dados da proposta via IA:", e);
            }

            await transferToHuman(ticket, input.motivo, state);
            responseText = "Ótimo! Sua proposta foi encaminhada para nossa equipe de vendas. Em breve um atendente dará continuidade para finalizar o processo.";
          } else if (toolUse.name === "consultar_lemitti_por_telefone") {
            try {
              let telefone = ticket.contact?.number || "";
              // Remove o DDI (55 do Brasil) que vem do WhatsApp para facilitar a busca no Lemitti
              if (telefone.startsWith("55") && telefone.length >= 12) {
                telefone = telefone.slice(2);
              }
              const result = await aiLemittiScraperService.consultarPorTelefone(telefone);

              let toolResultContent = "";
              if (result) {
                toolResultContent = `O Lemitti encontrou os seguintes dados para este telefone:\nNome: ${result.nome}\nCPF: ${result.cpf}\nData de Nascimento: ${result.data_nascimento}\n\nAGORA, pergunte ao cliente se ele confirma que é esta pessoa e se a data de nascimento confere. Se ele confirmar, você pode seguir para consultar os bancos. Se não confirmar, peça os dados manualmente.`;
              } else {
                toolResultContent = "O Lemitti NÃO encontrou dados para este telefone. Peça ao cliente o CPF e a Data de Nascimento manualmente.";
              }

              // Send tool result back to claude
              history.push({ role: "assistant", content: [toolUse] });
              history.push({ 
                role: "user", 
                content: [{
                  type: "tool_result",
                  tool_use_id: toolUse.id,
                  content: toolResultContent
                }]
              });
              
              const secondMsg = await anthropic.messages.create({
                model: config.model || "claude-3-5-sonnet-20240620",
                max_tokens: 1024,
                temperature: config.temperature,
                system: config.systemPrompt || DEFAULT_SYSTEM_PROMPT,
                messages: this.formatHistoryForClaude(history),
                tools: tools,
              });

              for (const secondBlock of secondMsg.content) {
                if (secondBlock.type === "text") {
                  responseText += secondBlock.text;
                } else if (secondBlock.type === "tool_use" && secondBlock.name === "transferir_para_vendedor") {
                  const transferInput = secondBlock.input as any;
                  await transferToHuman(ticket, transferInput.motivo, state);
                  return true;
                }
              }

              history.push({ role: "assistant", content: responseText });

            } catch (err) {
              console.error("Error calling Lemitti scraper", err);
              // Fallback gracioso, manda a IA pedir os dados manualmente
              history.push({ role: "assistant", content: [toolUse] });
              history.push({ 
                role: "user", 
                content: [{
                  type: "tool_result",
                  tool_use_id: toolUse.id,
                  content: "Erro no sistema Lemitti. Peça o CPF e Data de Nascimento manualmente ao cliente para continuarmos a simulação."
                }]
              });

              const fallbackMsg = await anthropic.messages.create({
                model: config.model || "claude-3-5-sonnet-20240620",
                max_tokens: 1024,
                temperature: config.temperature,
                system: config.systemPrompt || DEFAULT_SYSTEM_PROMPT,
                messages: this.formatHistoryForClaude(history),
                tools: tools,
              });

              await this.updateTokenUsage(config, state, fallbackMsg.usage);

              for (const fbBlock of fallbackMsg.content) {
                if (fbBlock.type === "text") {
                  responseText += fbBlock.text;
                }
              }

              history.push({ role: "assistant", content: responseText });
            }
          }
        }
      }

      if (responseText) {
        // Only if not already pushed by secondMsg flow
        if (history[history.length - 1].role !== "assistant" || typeof history[history.length - 1].content !== "string") {
            history.push({ role: "assistant", content: responseText });
        }
        
        await state.update({ conversationHistory: JSON.stringify(history) });

        // Simulate typing delay (aleatorio para nao ficar com tempo fixo/robotico)
        if (config.responseDelaySeconds > 0) {
          const base = config.responseDelaySeconds;
          // espera um tempo aleatorio entre base e base*2 segundos
          const jitteredSeconds = base + Math.random() * base;
          await new Promise(resolve =>
            setTimeout(resolve, jitteredSeconds * 1000)
          );
        }

        const sentMessage = await SendWhatsAppMessage({
          body: responseText,
          ticket,
          quotedMsg: undefined
        });

        await CreateMessageService({
          messageData: {
            id: sentMessage.id as string,
            ticketId: ticket.id,
            contactId: ticket.contactId,
            body: responseText,
            fromMe: true,
            read: true,
            mediaType: "chat",
            mediaUrl: "",
            quotedMsgId: undefined
          }
        });
      }

      return true;

    } catch (error) {
      console.error("AI Error:", error);
      return false; // fallback to human/normal flow
    }
  }

  private formatHistoryForClaude(history: any[]): any[] {
    // Anthropic API requires alternating user/assistant roles.
    // Also merge consecutive messages from the same role.
    const formatted: any[] = [];
    
    for (const msg of history) {
      if (formatted.length === 0) {
        formatted.push(msg);
        continue;
      }
      
      const lastMsg = formatted[formatted.length - 1];
      if (lastMsg.role === msg.role) {
        if (typeof lastMsg.content === "string" && typeof msg.content === "string") {
           lastMsg.content += "\n" + msg.content;
        } else {
           // Complex merge (arrays)
           if (!Array.isArray(lastMsg.content)) lastMsg.content = [{ type: "text", text: lastMsg.content }];
           if (!Array.isArray(msg.content)) msg.content = [{ type: "text", text: msg.content }];
           lastMsg.content.push(...msg.content);
        }
      } else {
        formatted.push(msg);
      }
    }
    
    // Anthropic must start with 'user'
    if (formatted.length > 0 && formatted[0].role !== "user") {
        formatted.shift();
    }
    
    return formatted;
  }

  private async updateTokenUsage(config: any, state: any, usage: any) {
    if (!usage) return;
    const input = usage.input_tokens || 0;
    const output = usage.output_tokens || 0;
    if (input === 0 && output === 0) return;

    try {
      await config.increment({ totalInputTokens: input, totalOutputTokens: output });
      await state.increment({ inputTokens: input, outputTokens: output });
    } catch (e) {
      console.error("Erro ao incrementar tokens:", e);
    }
  }
}

export const aiResponseService = new AIResponseService();
