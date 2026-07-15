import Ticket from "../../models/Ticket";
import Whatsapp from "../../models/Whatsapp";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";

interface FlowData {
  nodes: any[];
  edges: any[];
}

export const processChatbotFlow = async (
  ticket: Ticket,
  messageBody: string,
  whatsapp: Whatsapp
): Promise<boolean> => {
  if (!whatsapp.chatbotId || !whatsapp.chatbot || !whatsapp.chatbot.active) {
    return false; // Chatbot desativado ou não configurado
  }

  const flowDataStr = whatsapp.chatbot.flowData;
  if (!flowDataStr || flowDataStr === "{}") return false;

  let flow: FlowData;
  try {
    flow = JSON.parse(flowDataStr);
  } catch (e) {
    console.error("Erro ao parsear fluxo do chatbot:", e);
    return false;
  }

  const { nodes, edges } = flow;
  if (!nodes || nodes.length === 0) return false;

  let currentNodeId = ticket.chatbotNodeId;

  // Primeira vez
  if (!currentNodeId) {
    const startNode = nodes.find((n) => n.type === "startNode");
    if (!startNode) return false;

    // Transição imediata do Start para o próximo
    const edge = edges.find((e) => e.source === startNode.id);
    if (!edge) return false; // Início não tem saída

    currentNodeId = edge.target;
    return await executeNode(currentNodeId, nodes, edges, ticket);
  }

  // Já estamos em um nó. Interpretar resposta.
  const currentNode = nodes.find((n) => n.id === currentNodeId);
  if (!currentNode) {
    // Nó sumiu do mapa? Reseta e manda pra IA/humano
    await ticket.update({ chatbotNodeId: null });
    return false;
  }

  // Lógica de resposta (Menu)
  if (currentNode.type === "menuNode") {
    const options = currentNode.data.options || [];
    const choiceIndex = options.findIndex(
      (opt: string) => opt.toLowerCase().trim() === messageBody.toLowerCase().trim()
    );

    if (choiceIndex !== -1) {
      // O ReactFlow no nosso setup de menu dinâmico gera handles com id "option_{index}"
      // Precisamos achar a aresta que sai desse handle específico
      const handleId = `option_${choiceIndex}`;
      const chosenEdge = edges.find((e) => e.source === currentNode.id && e.sourceHandle === handleId);
      
      if (chosenEdge) {
        return await executeNode(chosenEdge.target, nodes, edges, ticket);
      } else {
        await SendWhatsAppMessage({ body: "Opção inválida ou fluxo incompleto.", ticket });
        return true; 
      }
    } else {
      // Opção inválida
      await SendWhatsAppMessage({ body: "Por favor, digite uma opção válida do menu.", ticket });
      return true;
    }
  } else if (currentNode.type === "textNode") {
    // Se o usuário responder a um textNode que parou, avança para o próximo.
    const outEdges = edges.filter((e) => e.source === currentNode.id);
    if (outEdges.length > 0) {
      return await executeNode(outEdges[0].target, nodes, edges, ticket);
    } else {
      await ticket.update({ chatbotNodeId: null });
      return false; // Vai pra IA
    }
  }

  return false;
};

const executeNode = async (
  nodeId: string,
  nodes: any[],
  edges: any[],
  ticket: Ticket
): Promise<boolean> => {
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) {
    await ticket.update({ chatbotNodeId: null });
    return false;
  }

  await ticket.update({ chatbotNodeId: node.id });

  if (node.type === "textNode") {
    if (node.data.text) {
      await SendWhatsAppMessage({ body: node.data.text, ticket });
    }
    
    // Se o bloco foi configurado para esperar resposta, encerra a execução e aguarda.
    if (node.data.waitForReply) {
      return true; // Retorna true informando que a mensagem foi tratada e o fluxo parou aqui.
    }

    // Auto-avança para o próximo se houver
    const outEdges = edges.filter((e) => e.source === node.id);
    if (outEdges.length > 0) {
      return await executeNode(outEdges[0].target, nodes, edges, ticket);
    }
    
    return true; // Aguarda resposta
  }

  if (node.type === "delayNode") {
    const delayMs = (node.data.delay || 0) * 1000;
    if (delayMs > 0) {
      await new Promise(r => setTimeout(r, delayMs));
    }
    const outEdges = edges.filter((e) => e.source === node.id);
    if (outEdges.length > 0) {
      return await executeNode(outEdges[0].target, nodes, edges, ticket);
    }
    return true;
  }

  if (node.type === "queueNode") {
    const queueId = node.data.queueId;
    if (queueId) {
      await ticket.update({ queueId: parseInt(queueId), chatbotNodeId: null });
    } else {
      await ticket.update({ chatbotNodeId: null });
    }
    return true; // Finaliza fluxo (vai pra fila) e não invoca IA nessa mensagem atual
  }

  if (node.type === "menuNode") {
    let msg = (node.data.text || "") + "\n";
    const options = node.data.options || [];
    options.forEach((opt: string) => {
      if (opt.trim() !== "") {
        msg += `\n- ${opt.trim()}`;
      }
    });
    await SendWhatsAppMessage({ body: msg, ticket });
    return true;
  }

  if (node.type === "aiNode") {
    // Chegou no nó da IA, o fluxo encerra e passa o controle
    await ticket.update({ chatbotNodeId: null });
    return false; // Retorna false para permitir que o handler invoque a IA logo em seguida
  }

  return true;
};
