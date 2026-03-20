import axios, { AxiosInstance } from 'axios';
import { CookieJar } from 'tough-cookie';
import { wrapper } from 'axios-cookiejar-support';

interface SyncLog {
  timestamp: string;
  action: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: unknown;
}

class ImproxyAxiosHelper {
  private client: AxiosInstance;
  private cookieJar: CookieJar;
  private logs: SyncLog[] = [];
  private baseUrl = 'https://admin1.improxy.com';

  constructor() {
    this.cookieJar = new CookieJar();
    this.client = wrapper(
      axios.create({
        baseURL: this.baseUrl,
        jar: this.cookieJar,
        withCredentials: true,
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'pt-PT,pt;q=0.9,en;q=0.8',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1',
        },
      })
    );
  }

  private addLog(action: string, status: 'success' | 'error' | 'warning', message: string, details?: unknown) {
    const log: SyncLog = {
      timestamp: new Date().toISOString(),
      action,
      status,
      message,
      details,
    };
    this.logs.push(log);
    console.log(`[${action}] ${status.toUpperCase()}: ${message}`);
  }

  async loginToImproxy(email: string, password: string): Promise<boolean> {
    try {
      this.addLog('Login', 'success', 'Iniciando login no Improxy');

      // 1. Fazer GET para obter a página de login e possíveis tokens CSRF
      this.addLog('Login', 'success', 'Obtendo página de login');
      const loginPageResponse = await this.client.get('/', {
        validateStatus: () => true, // Aceitar qualquer status
      });

      this.addLog('Login', 'success', `Status da página de login: ${loginPageResponse.status}`);

      // Extrair CSRF token se existir
      let csrfToken = '';
      const csrfMatch = loginPageResponse.data.match(/csrf["\']?\s*:\s*["\']([^"\']+)/i);
      if (csrfMatch) {
        csrfToken = csrfMatch[1];
        this.addLog('Login', 'success', `CSRF token encontrado: ${csrfToken.substring(0, 20)}...`);
      }

      // 2. Tentar fazer login com form-encoded
      this.addLog('Login', 'success', 'Enviando credenciais de login');
      
      const loginData = new URLSearchParams();
      loginData.append('email', email);
      loginData.append('password', password);
      if (csrfToken) {
        loginData.append('csrf', csrfToken);
      }

      const loginResponse = await this.client.post('/App_Modules/core/login/login.php', loginData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        validateStatus: () => true,
        maxRedirects: 10,
      });

      this.addLog('Login', 'success', `Resposta de login: ${loginResponse.status}`);

      // 3. Verificar se login foi bem-sucedido
      const finalUrl = loginResponse.request?.res?.responseUrl || loginResponse.config.url;
      this.addLog('Login', 'success', `URL final: ${finalUrl}`);

      // Fazer GET para verificar se está autenticado
      const verifyResponse = await this.client.get('/', {
        validateStatus: () => true,
      });

      const isLoggedIn = 
        !verifyResponse.data.includes('login') &&
        !verifyResponse.data.includes('password') &&
        verifyResponse.data.includes('condominio');

      if (isLoggedIn) {
        this.addLog('Login', 'success', 'Login bem-sucedido!');
        return true;
      } else {
        this.addLog('Login', 'error', 'Login falhou - página de login ainda visível');
        return false;
      }

    } catch (error) {
      this.addLog('Login', 'error', `Erro durante login: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }

  async getCondominios(): Promise<any[]> {
    try {
      this.addLog('GetCondominios', 'success', 'Obtendo lista de condomínios');

      const response = await this.client.get('/', {
        validateStatus: () => true,
      });

      // Extrair condomínios da página HTML
      const condominios: any[] = [];
      
      // Padrão 1: Links com href contendo condominio
      const condominioLinks = response.data.match(/href=["\']([^"\']*condominio[^"\']*)["\'][^>]*>([^<]+)</gi);
      if (condominioLinks) {
        condominioLinks.forEach((link: string) => {
          const match = link.match(/href=["\']([^"\']*)["\'][^>]*>([^<]+)/i);
          if (match) {
            const href = match[1];
            const nome = match[2].trim();
            const idMatch = href.match(/id[=\/](\d+)|condominio[=\/](\d+)/i);
            const id = idMatch ? (idMatch[1] || idMatch[2]) : href;
            
            if (nome && nome.length > 0 && nome.length < 200) {
              condominios.push({ id, nome, href });
            }
          }
        });
      }

      // Padrão 2: Tabelas com condomínios
      const tableRows = response.data.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi);
      if (tableRows && condominios.length === 0) {
        tableRows.forEach((row: string) => {
          const cells = row.match(/<td[^>]*>([^<]*)<\/td>/gi);
          if (cells && cells.length > 0) {
            const nome = cells[0].replace(/<[^>]*>/g, '').trim();
            if (nome && nome.length > 0 && nome.length < 200 && !nome.includes('login')) {
              condominios.push({
                id: `cond-${condominios.length}`,
                nome,
                href: '',
              });
            }
          }
        });
      }

      this.addLog('GetCondominios', 'success', `${condominios.length} condomínios encontrados`);
      return condominios;

    } catch (error) {
      this.addLog('GetCondominios', 'error', `Erro ao obter condomínios: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  async getFracoes(condominioId: string): Promise<any[]> {
    try {
      this.addLog('GetFracoes', 'success', `Obtendo frações para condomínio ${condominioId}`);

      const response = await this.client.get(`/?id=${condominioId}`, {
        validateStatus: () => true,
      });

      const fracoes: any[] = [];
      
      // Extrair frações da página
      const fractionRows = response.data.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi);
      if (fractionRows) {
        fractionRows.forEach((row: string) => {
          const cells = row.match(/<td[^>]*>([^<]*)<\/td>/gi);
          if (cells && cells.length > 0) {
            const numero = cells[0].replace(/<[^>]*>/g, '').trim();
            if (numero && numero.length > 0 && numero.length < 50) {
              fracoes.push({
                numero,
                condominio_id: condominioId,
              });
            }
          }
        });
      }

      this.addLog('GetFracoes', 'success', `${fracoes.length} frações encontradas`);
      return fracoes;

    } catch (error) {
      this.addLog('GetFracoes', 'error', `Erro ao obter frações: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  async getOcorrencias(condominioId: string): Promise<any[]> {
    try {
      this.addLog('GetOcorrencias', 'success', `Obtendo ocorrências para condomínio ${condominioId}`);

      const response = await this.client.get(`/?section=ocorrencias&id=${condominioId}`, {
        validateStatus: () => true,
      });

      const ocorrencias: any[] = [];
      
      // Extrair ocorrências da página
      const occurrenceRows = response.data.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi);
      if (occurrenceRows) {
        occurrenceRows.forEach((row: string) => {
          const cells = row.match(/<td[^>]*>([^<]*)<\/td>/gi);
          if (cells && cells.length > 0) {
            const titulo = cells[0].replace(/<[^>]*>/g, '').trim();
            if (titulo && titulo.length > 0 && titulo.length < 200) {
              ocorrencias.push({
                titulo,
                tipo: 'geral',
                urgencia: 'media',
                condominio_id: condominioId,
              });
            }
          }
        });
      }

      this.addLog('GetOcorrencias', 'success', `${ocorrencias.length} ocorrências encontradas`);
      return ocorrencias;

    } catch (error) {
      this.addLog('GetOcorrencias', 'error', `Erro ao obter ocorrências: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  getLogs(): SyncLog[] {
    return this.logs;
  }

  getLogsAsText(): string {
    return this.logs
      .map(log => `[${log.timestamp}] [${log.action}] ${log.status.toUpperCase()}: ${log.message}`)
      .join('\n');
  }
}

export async function syncImproxyWithAxios(email: string, password: string) {
  const helper = new ImproxyAxiosHelper();
  
  try {
    const loginSuccess = await helper.loginToImproxy(email, password);
    if (!loginSuccess) {
      return {
        success: false,
        error: 'Login falhou',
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
    return {
      success: false,
      error: String(error),
      logs: helper.getLogs(),
    };
  }
}
