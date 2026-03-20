import { chromium, Browser, Page } from 'playwright';

interface ImproxySyncLog {
  timestamp: string;
  step: string;
  status: 'success' | 'error' | 'warning';
  details: string;
  data?: unknown;
}

class ImproxyPlaywrightHelper {
  private browser: Browser | null = null;
  private logs: ImproxySyncLog[] = [];

  private addLog(step: string, status: 'success' | 'error' | 'warning', details: string, data?: unknown) {
    const log: ImproxySyncLog = {
      timestamp: new Date().toISOString(),
      step,
      status,
      details,
      data,
    };
    this.logs.push(log);
    console.log(`[${step}] ${status.toUpperCase()}: ${details}`);
  }

  async initialize() {
    try {
      this.browser = await chromium.launch({ headless: true });
      this.addLog('Initialize', 'success', 'Browser launched');
    } catch (error) {
      this.addLog('Initialize', 'error', `Failed to launch browser: ${error}`);
      throw error;
    }
  }

  async loginToImproxy(email: string, password: string): Promise<boolean> {
    if (!this.browser) {
      this.addLog('Login', 'error', 'Browser not initialized');
      return false;
    }

    let page: Page | null = null;
    try {
      page = await this.browser.newPage();
      this.addLog('Login', 'success', 'New page created');

      // Navegar para a página de login
      await page.goto('https://admin1.improxy.com/', { waitUntil: 'networkidle' });
      this.addLog('Login', 'success', 'Navigated to Improxy login page');

      // Verificar se já está autenticado
      const isLoggedIn = await page.$('a:has-text("Logout")');
      if (isLoggedIn) {
        this.addLog('Login', 'success', 'Already logged in');
        return true;
      }

      // Preencher formulário de login
      const emailInput = await page.$('input[type="email"], input[name*="email"], input[placeholder*="email"]');
      const passwordInput = await page.$('input[type="password"]');

      if (!emailInput || !passwordInput) {
        this.addLog('Login', 'warning', 'Email or password input not found, trying alternative selectors');
        
        // Tentar alternativas
        const inputs = await page.$$('input');
        if (inputs.length >= 2) {
          await inputs[0].fill(email);
          await inputs[1].fill(password);
          this.addLog('Login', 'success', 'Filled login form (alternative method)');
        } else {
          this.addLog('Login', 'error', 'Could not find login inputs');
          return false;
        }
      } else {
        await emailInput.fill(email);
        await passwordInput.fill(password);
        this.addLog('Login', 'success', 'Filled login form');
      }

      // Submeter formulário
      const submitButton = await page.$('button[type="submit"], button:has-text("Login"), button:has-text("Entrar")');
      if (submitButton) {
        await submitButton.click();
        this.addLog('Login', 'success', 'Clicked submit button');
      } else {
        // Tentar pressionar Enter
        await passwordInput?.press('Enter');
        this.addLog('Login', 'success', 'Pressed Enter');
      }

      // Aguardar redirecionamento
      await page.waitForNavigation({ waitUntil: 'networkidle', timeout: 10000 }).catch(() => {
        this.addLog('Login', 'warning', 'Navigation timeout (may be normal)');
      });

      // Verificar se login foi bem-sucedido
      const logoutButton = await page.$('a:has-text("Logout"), a:has-text("Sair")');
      if (logoutButton) {
        this.addLog('Login', 'success', 'Login successful - Logout button found');
        return true;
      }

      // Verificar URL
      const url = page.url();
      this.addLog('Login', 'warning', `Current URL: ${url}`);

      if (url.includes('login') || url.includes('auth')) {
        this.addLog('Login', 'error', 'Still on login page - credentials may be invalid');
        return false;
      }

      this.addLog('Login', 'success', 'Likely logged in (no logout button found but not on login page)');
      return true;
    } catch (error) {
      this.addLog('Login', 'error', `Login failed: ${error}`);
      return false;
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  async getCondominios(): Promise<any[]> {
    if (!this.browser) {
      this.addLog('GetCondominios', 'error', 'Browser not initialized');
      return [];
    }

    let page: Page | null = null;
    try {
      page = await this.browser.newPage();
      this.addLog('GetCondominios', 'success', 'New page created');

      // Navegar para página de condomínios
      await page.goto('https://admin1.improxy.com/', { waitUntil: 'networkidle' });
      this.addLog('GetCondominios', 'success', 'Navigated to main page');

      // Extrair condomínios da página
      const condominios = await page.evaluate(() => {
        const items: any[] = [];
        
        // Tentar vários seletores
        const rows = document.querySelectorAll('table tr, div.condominio, li[data-id], a[href*="condominio"]');
        
        rows.forEach((row, index) => {
          const text = row.textContent || '';
          const href = (row as any).href || (row.querySelector('a') as any)?.href || '';
          
          // Extrair ID do href
          const idMatch = href.match(/id[=\/](\d+)|condominio[=\/](\d+)/i);
          const id = idMatch ? (idMatch[1] || idMatch[2]) : `cond-${index}`;
          
          if (text.trim().length > 0) {
            items.push({
              id,
              nome: text.substring(0, 100).trim(),
              href,
            });
          }
        });
        
        return items;
      });

      this.addLog('GetCondominios', 'success', `Found ${condominios.length} condominios`, { count: condominios.length });
      return condominios;
    } catch (error) {
      this.addLog('GetCondominios', 'error', `Failed to get condominios: ${error}`);
      return [];
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  async getFracoes(condominioId: string): Promise<any[]> {
    if (!this.browser) {
      this.addLog('GetFracoes', 'error', 'Browser not initialized');
      return [];
    }

    let page: Page | null = null;
    try {
      page = await this.browser.newPage();
      this.addLog('GetFracoes', 'success', `New page created for condominio ${condominioId}`);

      // Navegar para página de frações
      const url = `https://admin1.improxy.com/?id=${condominioId}`;
      await page.goto(url, { waitUntil: 'networkidle' });
      this.addLog('GetFracoes', 'success', `Navigated to fracoes page: ${url}`);

      // Extrair frações
      const fracoes = await page.evaluate(() => {
        const items: any[] = [];
        const rows = document.querySelectorAll('table tr, div.fracao, li[data-fracao]');
        
        rows.forEach((row) => {
          const text = row.textContent || '';
          if (text.trim().length > 0) {
            items.push({
              numero: text.substring(0, 50).trim(),
              condominio_id: '',
            });
          }
        });
        
        return items;
      });

      this.addLog('GetFracoes', 'success', `Found ${fracoes.length} fracoes`, { count: fracoes.length });
      return fracoes;
    } catch (error) {
      this.addLog('GetFracoes', 'error', `Failed to get fracoes: ${error}`);
      return [];
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  async getOcorrencias(condominioId: string): Promise<any[]> {
    if (!this.browser) {
      this.addLog('GetOcorrencias', 'error', 'Browser not initialized');
      return [];
    }

    let page: Page | null = null;
    try {
      page = await this.browser.newPage();
      this.addLog('GetOcorrencias', 'success', `New page created for condominio ${condominioId}`);

      // Navegar para página de ocorrências
      const url = `https://admin1.improxy.com/?section=ocorrencias&id=${condominioId}`;
      await page.goto(url, { waitUntil: 'networkidle' });
      this.addLog('GetOcorrencias', 'success', `Navigated to ocorrencias page: ${url}`);

      // Extrair ocorrências
      const ocorrencias = await page.evaluate(() => {
        const items: any[] = [];
        const rows = document.querySelectorAll('table tr, div.ocorrencia, li[data-ocorrencia]');
        
        rows.forEach((row) => {
          const text = row.textContent || '';
          if (text.trim().length > 0) {
            items.push({
              titulo: text.substring(0, 100).trim(),
              tipo: 'geral',
              urgencia: 'media',
              condominio_id: '',
            });
          }
        });
        
        return items;
      });

      this.addLog('GetOcorrencias', 'success', `Found ${ocorrencias.length} ocorrencias`, { count: ocorrencias.length });
      return ocorrencias;
    } catch (error) {
      this.addLog('GetOcorrencias', 'error', `Failed to get ocorrencias: ${error}`);
      return [];
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.addLog('Close', 'success', 'Browser closed');
    }
  }

  getLogs(): ImproxySyncLog[] {
    return this.logs;
  }

  getLogsAsText(): string {
    return this.logs
      .map(log => `[${log.timestamp}] [${log.step}] ${log.status.toUpperCase()}: ${log.details}`)
      .join('\n');
  }
}

export async function syncImproxyWithPlaywright(email: string, password: string) {
  const helper = new ImproxyPlaywrightHelper();
  
  try {
    await helper.initialize();
    
    const loginSuccess = await helper.loginToImproxy(email, password);
    if (!loginSuccess) {
      return {
        success: false,
        error: 'Login failed',
        logs: helper.getLogs(),
      };
    }

    const condominios = await helper.getCondominios();
    const allFracoes: any[] = [];
    const allOcorrencias: any[] = [];

    for (const cond of condominios) {
      const fracoes = await helper.getFracoes(cond.id);
      const ocorrencias = await helper.getOcorrencias(cond.id);
      
      allFracoes.push(...fracoes);
      allOcorrencias.push(...ocorrencias);
    }

    await helper.close();

    return {
      success: true,
      data: {
        condominios,
        fracoes: allFracoes,
        ocorrencias: allOcorrencias,
      },
      logs: helper.getLogs(),
    };
  } catch (error) {
    await helper.close();
    return {
      success: false,
      error: String(error),
      logs: helper.getLogs(),
    };
  }
}
