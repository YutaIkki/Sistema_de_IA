import puppeteer, { Browser, Page } from "puppeteer";
import { getAIConfig } from "./AIConfigService";

export interface LemittiResult {
  nome: string;
  cpf: string;
  data_nascimento: string;
}

class AILemittiScraperService {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private isLoggedIn: boolean = false;
  private isProcessing: boolean = false;

  async ensureLoggedIn(): Promise<void> {
    if (this.isLoggedIn && this.browser && this.page) {
      try {
        const url = this.page.url();
        if (url.includes("login")) {
          this.isLoggedIn = false;
        } else {
          return;
        }
      } catch (e) {
        this.isLoggedIn = false;
      }
    }

    const config = await getAIConfig();
    if (!config.enabled || !config.lemittiUrl || !config.lemittiEmail || !config.lemittiPassword) {
      throw new Error("Configurações do Lemitti ausentes na IA (URL, Email ou Senha).");
    }

    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true, // true em produção, false para debugar visualmente
        args: ["--no-sandbox", "--disable-setuid-sandbox"]
      });
    }

    if (!this.page) {
      this.page = await this.browser.newPage();
      await this.page.setViewport({ width: 1280, height: 800 });
    }

    await this.page.goto(config.lemittiUrl, { waitUntil: "networkidle2" });
    
    // Login form interaction (baseado em inputs comuns de login, ex: email, senha)
    await this.page.waitForSelector("input[type='email'], input[name='email'], input[placeholder*='E-mail']", { timeout: 10000 }).catch(() => null);
    
    await this.page.evaluate((email, password) => {
      const inputs = Array.from(document.querySelectorAll('input'));
      
      const emailInput = inputs.find(i => i.type === 'email' || i.name?.toLowerCase().includes('email') || i.placeholder?.toLowerCase().includes('email') || i.placeholder?.toLowerCase().includes('login'));
      if (emailInput) {
        emailInput.value = email;
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));
        emailInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const passInput = inputs.find(i => i.type === 'password' || i.name?.toLowerCase().includes('password') || i.name?.toLowerCase().includes('senha'));
      if (passInput) {
        passInput.value = password;
        passInput.dispatchEvent(new Event('input', { bubbles: true }));
        passInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const submitBtn = Array.from(document.querySelectorAll('button')).find(b => b.type === 'submit' || b.textContent?.toLowerCase().includes('entrar') || b.textContent?.toLowerCase().includes('login'));
      if (submitBtn) {
        submitBtn.click();
      }
    }, config.lemittiEmail, config.lemittiPassword);

    // Wait for redirect to dashboard
    await this.page.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => null);
    this.isLoggedIn = true;
  }

  async consultarPorTelefone(telefone: string): Promise<LemittiResult | null> {
    if (this.isProcessing) {
      throw new Error("O scraper do Lemitti já está em uso. Tente novamente em alguns segundos.");
    }
    
    this.isProcessing = true;
    
    try {
      await this.ensureLoggedIn();
      if (!this.page) throw new Error("Page not initialized");

      // No header do Lemitti: Consultas -> Telefone
      // Isso seria um click, mas como não temos a URL exata, vamos tentar simular os clicks.
      await this.page.evaluate(() => {
        // Tenta achar "Consultas"
        const links = Array.from(document.querySelectorAll('a, button, span, div'));
        const consultasMenu = links.find(el => el.textContent?.trim().toLowerCase() === 'consultas' || el.textContent?.trim().toLowerCase().includes('consulta'));
        if (consultasMenu) {
            (consultasMenu as HTMLElement).click();
        }
      });
      await new Promise(r => setTimeout(r, 1000)); // wait for dropdown

      await this.page.evaluate(() => {
        // Tenta achar "Telefone"
        const links = Array.from(document.querySelectorAll('a, button, span, div'));
        const telefoneMenu = links.find(el => el.textContent?.trim().toLowerCase() === 'telefone' || el.textContent?.trim().toLowerCase().includes('telefone'));
        if (telefoneMenu) {
            (telefoneMenu as HTMLElement).click();
        }
      });

      await new Promise(r => setTimeout(r, 3000)); // wait page load
      
      // O usuário informou que cola o telefone na área e clica na lupa
      await this.page.evaluate((tel) => {
        const inputs = Array.from(document.querySelectorAll('input'));
        // Acha um input que pareça de telefone ou busca
        const telInput = inputs.find(i => i.placeholder?.toLowerCase().includes('telefone') || i.name?.toLowerCase().includes('telefone') || i.type === 'text' || i.type === 'search');
        if (telInput) {
            telInput.value = tel;
            telInput.dispatchEvent(new Event('input', { bubbles: true }));
        }

        // Clica na lupa (botão de busca)
        const buttons = Array.from(document.querySelectorAll('button'));
        const lupaBtn = buttons.find(b => b.querySelector('svg') || b.querySelector('i') || b.textContent?.toLowerCase().includes('buscar') || b.textContent?.toLowerCase().includes('pesquisar'));
        if (lupaBtn) {
            lupaBtn.click();
        }
      }, telefone);

      await new Promise(r => setTimeout(r, 5000)); // wait search results

      // Avalia resultados. Procura algo no formato de CPF
      const cpfResult = await this.page.evaluate(() => {
        // Procurar por textos que casem com a regex de CPF (000.000.000-00)
        const cpfRegex = /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/;
        const allText = document.body.innerText;
        const match = allText.match(cpfRegex);
        return match ? match[0] : null;
      });

      // Se encontrou CPF, o usuário disse: clica na opção que é um CPF
      if (!cpfResult) {
          return null; // Não encontrou CPF vinculado
      }

      await this.page.evaluate((cpf) => {
          // Busca a âncora/link que contém o CPF e clica
          const links = Array.from(document.querySelectorAll('a, td, span')).filter(el => el.textContent?.includes(cpf));
          if (links.length > 0) {
              const el = links[0] as HTMLElement;
              el.click();
          }
      }, cpfResult);

      await new Promise(r => setTimeout(r, 2000)); // wait for input to fill

      // "o campo superior já vem preenchido com o cpf ai vocÊ clcia na lupa e busca novamente"
      await this.page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          const lupaBtn = buttons.find(b => b.querySelector('svg') || b.querySelector('i') || b.textContent?.toLowerCase().includes('buscar') || b.textContent?.toLowerCase().includes('pesquisar'));
          if (lupaBtn) {
              lupaBtn.click();
          }
      });

      await new Promise(r => setTimeout(r, 5000)); // wait detailed results

      // Extrai Nome, Nascimento e CPF da tabela "DADOS GERAIS"
      const details = await this.page.evaluate(() => {
          let nomeStr = "";
          let dataNascStr = "";
          let cpfStr = "";

          // Tenta pegar da tabela conforme o print
          const trs = Array.from(document.querySelectorAll('tr'));
          for (const tr of trs) {
              const tds = Array.from(tr.querySelectorAll('td, th'));
              if (tds.length >= 2) {
                  const label = (tds[0].textContent || "").trim().toLowerCase();
                  const value = (tds[1].textContent || "").trim();
                  
                  if (label === 'nome' && !nomeStr) {
                      nomeStr = value;
                  } else if (label.includes('cpf') || label.includes('documento') && !cpfStr) {
                      cpfStr = value;
                  } else if (label.includes('data de nasc') && !dataNascStr) {
                      // O valor será tipo "20/02/2003 (23 anos)", a gente pega só a data
                      const match = value.match(/\b\d{2}\/\d{2}\/\d{4}\b/);
                      if (match) {
                          dataNascStr = match[0];
                      }
                  }
              }
          }

          return { nome: nomeStr, data_nascimento: dataNascStr, cpf: cpfStr };
      });

      // Se a extração da tabela falhar, usamos regex como fallback
      if (!details.nome) {
          details.nome = await this.page.evaluate(() => {
              // Simples heurística se a tabela não tiver a formatação exata
              const text = document.body.innerText;
              const matches = text.match(/Nome\s*([A-Z\s]+)/i);
              return matches ? matches[1].trim() : "";
          });
      }

      if (!details.data_nascimento) {
          details.data_nascimento = await this.page.evaluate(() => {
              const text = document.body.innerText;
              const dateMatch = text.match(/\b\d{2}\/\d{2}\/\d{4}\b/);
              return dateMatch ? dateMatch[0] : "";
          });
      }

      if (!details.nome) {
          return null; // Failed to parse
      }

      return {
          nome: details.nome,
          cpf: details.cpf || cpfResult,
          data_nascimento: details.data_nascimento
      };

    } catch (error) {
      console.error("Error in AILemittiScraperService:", error);
      
      // Fallback para não quebrar a aplicação. Se der erro, retorna null e a IA segue o fluxo de perguntar manualmente.
      return null;
    } finally {
      this.isProcessing = false;
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
      this.isLoggedIn = false;
    }
  }
}

export const aiLemittiScraperService = new AILemittiScraperService();
