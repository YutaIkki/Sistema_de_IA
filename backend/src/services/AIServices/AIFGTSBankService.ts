import axios from "axios";
import { BankResult } from "./AIBankScraperService";

// Helper function to extract numbers only
const normalizeCpf = (cpf: string) => cpf.replace(/\D/g, "");

class AIFGTSBankService {
  /**
   * Main orchestrator: Calls each active FGTS bank and aggregates results.
   */
  public async consultarBancosFGTS(
    nome: string,
    cpf: string,
    nascimento: string,
    activeBanks: Array<{ name: string; credentials: any }>
  ): Promise<BankResult[]> {
    const results: BankResult[] = [];
    const cpfNum = normalizeCpf(cpf);

    for (const bank of activeBanks) {
      try {
        const bankName = bank.name.trim();

        if (bankName === "Nossa Fintech (FGTS)") {
          const res = await this.consultarNossaFintech(cpfNum, bank.credentials);
          results.push(res);
        } else if (bankName === "Taquitado") {
          const res = await this.consultarTaquitado(cpfNum, bank.credentials);
          results.push(res);
        } else if (bankName === "Facta FGTS") {
          const res = await this.consultarFactaFGTS(cpfNum, bank.credentials);
          results.push(res);
        } else if (bankName === "V8 FGTS") {
          const res = await this.consultarV8FGTS(cpfNum, bank.credentials);
          results.push(res);
        } else if (bankName === "Hub FGTS") {
          const res = await this.consultarHubFGTS(cpfNum, bank.credentials);
          results.push(res);
        } else {
          // If we encounter an unknown bank under FGTS product, just ignore or log
          console.log(`[AIFGTSBankService] Unrecognized FGTS Bank: ${bankName}`);
        }
      } catch (error: any) {
        console.error(`[AIFGTSBankService] Error consulting ${bank.name}:`, error?.message || error);
        results.push({
          banco: bank.name,
          status: "ERRO",
          mensagemErro: "Falha na comunicação com a API do banco."
        });
      }
    }

    return results;
  }

  // ==============================================================================
  // Nossa Fintech (FGTS)
  // ==============================================================================
  private async consultarNossaFintech(cpf: string, creds: any): Promise<BankResult> {
    // Requires access_token, we assume it's in credentials or we have a static URL
    // If the token expires we would need the login logic, but the python code didn't provide it inline.
    const token = creds?.access_token || creds?.token || "";
    if (!token) {
      return { banco: "Nossa Fintech (FGTS)", status: "ERRO", mensagemErro: "Token não configurado" };
    }

    const url = "https://api.anossafintech.com.br/nossa/v1/balance";
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    };

    const payload = {
      cpf: cpf,
      service_type: "FGTS" // Assumed default if not passed
    };

    try {
      const response = await axios.post(url, payload, { headers, timeout: 30000 });
      const data = response.data;
      
      // We assume data has some structure to determine margin. For example:
      if (data.status === "success" || data.amount !== undefined) {
        return {
          banco: "Nossa Fintech (FGTS)",
          status: "OK",
          elegivel: "SIM",
          margemDisponivel: `R$ ${data.amount || data.saldo_total || 0}`,
          nome: data.client?.name || ""
        };
      }

      return {
        banco: "Nossa Fintech (FGTS)",
        status: "ERRO",
        mensagemErro: data.error_message || "Saldo não encontrado"
      };
    } catch (error: any) {
      let erroMsg = "Falha na comunicação";
      if (error.response?.data?.data?.error_message_ptBR) {
        erroMsg = error.response.data.data.error_message_ptBR;
      } else if (error.response?.data?.error_message) {
        erroMsg = error.response.data.error_message;
      }
      return { banco: "Nossa Fintech (FGTS)", status: "ERRO", mensagemErro: erroMsg };
    }
  }

  // ==============================================================================
  // Taquitado
  // ==============================================================================
  private async consultarTaquitado(cpf: string, creds: any): Promise<BankResult> {
    const apiKey = creds?.api_key || "Ntdu9OGX.zNzsgm57yMCRFhH7Kv3KOV0LhcIWZD8i"; // using provided fallback
    const baseUrl = "https://loan-service.ta-quitado.com";
    const headers = {
      "X-Api-Key": apiKey,
      "Content-Type": "application/json"
    };

    try {
      // Create balance request
      const reqRes = await axios.post(
        `${baseUrl}/api/fgts/v1/balance-request/`,
        { cpf, default_banking_backend: "__all__" },
        { headers, timeout: 30000 }
      );
      
      const balanceData = Array.isArray(reqRes.data) ? (reqRes.data[0] || {}) : reqRes.data;
      const status = balanceData.status;

      if (status === "BALANCE_CHECKED" && balanceData.id) {
        // Try to simulate to get total
        try {
          const simRes = await axios.post(
            `${baseUrl}/api/fgts/v2/balance-request/${balanceData.id}/simulate`,
            {},
            { headers, timeout: 30000 }
          );
          
          if (simRes.status === 200 || simRes.status === 201) {
            const simulations = simRes.data;
            let saldoTotal = 0.0;

            if (Array.isArray(simulations)) {
              const simOk = simulations.filter((s: any) => s.ok && s.simulation);
              if (simOk.length > 0) {
                const melhor = simOk.reduce((prev: any, current: any) => 
                  (prev.simulation?.installments?.length || 0) > (current.simulation?.installments?.length || 0) ? prev : current
                );
                saldoTotal = parseFloat(melhor.simulation?.due_amount || 0);
              }
            }

            return {
              banco: "Taquitado",
              status: "OK",
              elegivel: "SIM",
              margemDisponivel: `R$ ${saldoTotal.toFixed(2)}`
            };
          }
        } catch (simError) {
          console.error("Taquitado Simulation Error:", simError);
        }
        
        return {
          banco: "Taquitado",
          status: "OK",
          elegivel: "SIM",
          margemDisponivel: "Saldo consultado. Verifique os valores disponíveis no sistema."
        };
      }

      // Check if requires authorization
      if (status === "DID_NOT_AUTHORIZED_BANKING_BACKEND") {
        let authBanks = "";
        if (balanceData.detail?.authorization_required_on_banks?.length) {
          authBanks = balanceData.detail.authorization_required_on_banks.join(", ");
        }
        return {
          banco: "Taquitado",
          status: "AUTORIZAÇÃO",
          mensagemErro: `Autorize no app FGTS: ${authBanks}`
        };
      }

      return {
        banco: "Taquitado",
        status: "NA ESTEIRA",
        mensagemErro: `Processando consulta... Status: ${status}`
      };
    } catch (error: any) {
      return {
        banco: "Taquitado",
        status: "ERRO",
        mensagemErro: error.response?.data?.message || "Erro ao consultar"
      };
    }
  }

  // ==============================================================================
  // Facta FGTS
  // ==============================================================================
  private async consultarFactaFGTS(cpf: string, creds: any): Promise<BankResult> {
    const proxyUrl = process.env.FACTA_PROXY_URL || "http://caddy/facta";
    const basicAuth = creds?.basic || "OTY1NTI6ZjRzaXV0azJ1ZWNhNDVldXhnOXc=";

    try {
      // 1. Gera token
      const tokenRes = await axios.get(`${proxyUrl}/gera-token`, {
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "X-API-KEY": "Tech@2026"
        },
        timeout: 20000
      });

      const token = tokenRes.data?.token;
      if (!token) throw new Error("Token não retornado");

      // 2. Consulta Saldo
      const saldoRes = await axios.get(`${proxyUrl}/fgts/saldo`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "X-API-KEY": "Tech@2026"
        },
        params: { cpf },
        timeout: 20000
      });

      const data = saldoRes.data;
      if (data.erro || !data.retorno) {
        return {
          banco: "Facta FGTS",
          status: "ERRO",
          mensagemErro: data.mensagem || "Erro na consulta"
        };
      }

      const saldoTotal = data.retorno?.saldo_total || 0;
      return {
        banco: "Facta FGTS",
        status: "OK",
        elegivel: "SIM",
        margemDisponivel: `R$ ${saldoTotal}`
      };
    } catch (error: any) {
      return {
        banco: "Facta FGTS",
        status: "ERRO",
        mensagemErro: error.message || "Erro ao consultar Facta"
      };
    }
  }

  // ==============================================================================
  // V8 FGTS
  // ==============================================================================
  private async consultarV8FGTS(cpf: string, creds: any): Promise<BankResult> {
    const v8Token = creds?.token || ""; // Assuming token is provided via creds
    if (!v8Token) {
      return { banco: "V8 FGTS", status: "ERRO", mensagemErro: "Token V8 não configurado nas credenciais do banco." };
    }

    const headers = {
      Authorization: `Bearer ${v8Token}`,
      "Content-Type": "application/json"
    };

    try {
      const balanceUrl = "https://bff.v8sistema.com/fgts/balance";
      
      // POST Create balance request
      await axios.post(
        balanceUrl,
        { documentNumber: cpf, provider: "bms" },
        { headers, timeout: 30000 }
      );

      // GET Balance (poll a few times in real scenario, here we'll try once or twice)
      // Since AI flows need relatively quick responses, we will do a max of 3 polls with 5s delay.
      for (let i = 0; i < 3; i++) {
        await new Promise(r => setTimeout(r, 5000));
        
        const getRes = await axios.get(`${balanceUrl}?search=${cpf}`, { headers, timeout: 20000 });
        const list = getRes.data?.data || [];
        if (list.length > 0) {
          const info = list[0];
          if (info.status === "success") {
            return {
              banco: "V8 FGTS",
              status: "OK",
              elegivel: "SIM",
              margemDisponivel: `R$ ${info.amount || 0}`
            };
          } else if (info.status === "error") {
            return {
              banco: "V8 FGTS",
              status: "ERRO",
              mensagemErro: info.statusInfo || "Erro V8"
            };
          }
        }
      }

      return {
        banco: "V8 FGTS",
        status: "NA ESTEIRA",
        mensagemErro: "Consulta em processamento. Pode demorar alguns instantes."
      };
    } catch (error: any) {
      return {
        banco: "V8 FGTS",
        status: "ERRO",
        mensagemErro: error.response?.data?.detail || "Erro ao comunicar com a V8"
      };
    }
  }

  // ==============================================================================
  // Hub FGTS
  // ==============================================================================
  private async consultarHubFGTS(cpf: string, creds: any): Promise<BankResult> {
    const username = creds?.username || "thaina.admin458";
    const password = creds?.password || "Tech@2811";
    const lojaId = creds?.loja_id || 13546;

    try {
      // 1. Gera Token
      const loginRes = await axios.post(
        "https://api.hubcredito.com.br/api/Login",
        { userName: username, password, grantTypes: "password" },
        { timeout: 15000 }
      );

      const token = loginRes.data?.value?.token?.accessToken;
      if (!token) throw new Error("Token HUB FGTS não retornado");

      // 2. Simula
      const simRes = await axios.post(
        "https://api.hubcredito.com.br/api/proposta/simulacaoFGTSBancarizador",
        { cpfCliente: cpf, lojaId, bancarizador: "BMP" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          timeout: 60000
        }
      );

      const data = simRes.data;
      if (data.hasError) {
        const errors = (data.errors || []).join(", ");
        return {
          banco: "Hub FGTS",
          status: "ERRO",
          mensagemErro: errors || "Erro desconhecido HUB"
        };
      }

      if (data.hasSuccess) {
        // Here we should parse the payload. Assuming 'value' has the proposals or margin.
        let saldoLiberado = "Verifique o sistema para detalhes";
        
        // Exemplo simplificado de extração: se tiver lista de propostas, soma ou pega a maior
        if (Array.isArray(data.value) && data.value.length > 0) {
           const valores = data.value.map((v: any) => v.valorLiquidoLiberado || 0);
           const maxValor = Math.max(...valores);
           if (maxValor > 0) {
             saldoLiberado = `R$ ${maxValor.toFixed(2)}`;
           }
        } else if (data.value && data.value.valorLiquidoLiberado) {
           saldoLiberado = `R$ ${data.value.valorLiquidoLiberado}`;
        }

        return {
          banco: "Hub FGTS",
          status: "OK",
          elegivel: "SIM",
          margemDisponivel: saldoLiberado
        };
      }

      return {
        banco: "Hub FGTS",
        status: "ERRO",
        mensagemErro: "Resposta inválida"
      };
    } catch (error: any) {
      return {
        banco: "Hub FGTS",
        status: "ERRO",
        mensagemErro: error.message || "Falha na comunicação com HUB"
      };
    }
  }
}

export const aiFGTSService = new AIFGTSBankService();
