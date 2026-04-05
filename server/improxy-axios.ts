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

interface ImproxyCondominium {
  id: number;
  code: string;
  name: string;
  vatNumber: string;
  isPremiumCondominium: boolean;
  address?: {
    address: string;
    boxNumber: string;
    zipCode: string;
    zipLocation: string;
  };
  managers?: Array<{
    id: number;
    name: string;
    contacts: Array<{
      typeId: number;
      contact: string;
      isMain: boolean;
    }>;
  }>;
}

interface ImproxyOccurrence {
  id: number;
  subsidiary_id: number;
  internal_sequential_number: number;
  condominium_id: number;
  subject: string;
  description: string;
  start_date: string;
  close_date: string | null;
  reported_by: Array<{
    entity_id: number;
    name: string;
    email: string;
    cell_phone: string;
    tags: string[];
  }>;
  assigned_to: Array<{
    entity_id: number;
    name: string;
    email: string;
    cell_phone: string;
    tags: string[];
  }>;
  type_id: number;
  type_description: string;
  equipment_id: number | null;
  equipment_name: string | null;
  intervention_obs: string | null;
  intervention_type: number | null;
  intervention_start_date: string | null;
  intervention_close_date: string | null;
  conclude_until_date: string | null;
  attachments: unknown[];
  zone: unknown;
}

class ImproxyClient {
  private handlerClient: AxiosInstance;
  private apiClient: AxiosInstance | null = null;
  private cookieJar: CookieJar;
  private logs: SyncLog[] = [];
  private baseUrl: string;
  private apiUrl = 'https://adminapi.improxy.com';
  private apiToken: string | null = null;
  private email: string;
  private password: string;

  constructor(baseUrl?: string, email?: string, password?: string) {
    this.baseUrl = baseUrl || 'https://admin1.improxy.com';
    this.email = email || '';
    this.password = password || '';
    this.cookieJar = new CookieJar();
    this.handlerClient = wrapper(
      axios.create({
        baseURL: this.baseUrl,
        jar: this.cookieJar,
        withCredentials: true,
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json, text/javascript, */*; q=0.01',
          'Accept-Language': 'pt-PT,pt;q=0.9,en-US;q=0.8,en;q=0.7',
          'X-Requested-With': 'XMLHttpRequest',
          'Referer': 'https://admin1.improxy.com/',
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
    console.log(`[Improxy][${action}] ${status.toUpperCase()}: ${message}`);
  }

  /**
   * Login no Improxy usando o fluxo correto:
   * 1. GET / -> Obter cookie ASP.NET_SessionId
   * 2. GET /App_Modules/core/login/handlers/login.ashx?action=0 -> Login com token JSON
   * 3. GET /App_Modules/core/login/handlers/login.ashx?action=1 -> Setup (obter redirect URL)
   * 4. GET /default.aspx -> Entrar na aplicação e obter CoreApiToken
   */
  async login(emailParam?: string, passwordParam?: string): Promise<{ success: boolean; error?: string }> {
    const email = emailParam || this.email;
    const password = passwordParam || this.password;
    if (!email || !password) {
      return { success: false, error: 'Email e password são obrigatórios' };
    }
    try {
      this.addLog('Login', 'success', 'Passo 1: Obtendo cookie de sessão...');
      
      // Step 1: Get session cookie
      await this.handlerClient.get('/', {
        headers: { 'Accept': 'text/html', 'X-Requested-With': undefined },
        validateStatus: () => true,
      });
      this.addLog('Login', 'success', 'Cookie de sessão obtido');

      // Step 2: Login with token JSON via GET
      this.addLog('Login', 'success', 'Passo 2: Enviando credenciais...');
      const token = {
        Type: 0,
        Culture: 'pt-PT',
        Guid: '',
        Company: '',
        UserName: email,
        Password: password,
        ExpireDate: null,
        Link: null,
        Error: 0,
        PageTitle: '',
        KeepToken: false,
        UserID: 0,
        FeedBackUrl: null,
        Default: '',
        RedirectUrl: '',
        Retry: 2,
        UserNameRecover: '',
      };

      const loginResp = await this.handlerClient.get(
        '/App_Modules/core/login/handlers/login.ashx',
        {
          params: {
            action: '0',
            checkmultiaccess: 'true',
            closesession: 'true',
            token: JSON.stringify(token),
            is_deco: 'false',
            screen_width: '1920',
          },
          validateStatus: () => true,
        }
      );

      const loginData = loginResp.data;
      this.addLog('Login', 'warning', `Login response: success=${loginData?.success}, result=${loginData?.result}, message=${loginData?.message}`);
      
      // IMPORTANTE: O Improxy retorna success=true mesmo com credenciais erradas!
      // O campo correto para verificar é "result" (true = login OK, false = credenciais inválidas)
      if (!loginData?.result) {
        const errorMsg = loginData?.message || loginData?.submessage || 'Credenciais inválidas';
        this.addLog('Login', 'error', `Login falhou: ${errorMsg}`, loginData);
        return { success: false, error: `Credenciais inválidas: ${errorMsg}` };
      }
      this.addLog('Login', 'success', 'Credenciais aceites!');

      // Step 3: Setup - get redirect URL
      this.addLog('Login', 'success', 'Passo 3: Obtendo URL de redirecionamento...');
      const setupResp = await this.handlerClient.get(
        '/App_Modules/core/login/handlers/login.ashx',
        { params: { action: '1' }, validateStatus: () => true }
      );
      
      const setupData = setupResp.data;
      this.addLog('Login', 'warning', `Setup response status: ${setupResp.status}`, {
        statusCode: setupResp.status,
        headers: Object.fromEntries(Object.entries(setupResp.headers || {}).filter(([k]) => ['content-type', 'set-cookie', 'location'].includes(k.toLowerCase()))),
        dataType: typeof setupData,
        dataPreview: typeof setupData === 'string' ? setupData.substring(0, 500) : JSON.stringify(setupData)?.substring(0, 500),
      });
      
      if (!setupData?.success) {
        // Tentar interpretar resposta como string (pode ser HTML redirect)
        if (typeof setupData === 'string' && (setupData.includes('default.aspx') || setupData.includes('redirect'))) {
          this.addLog('Login', 'warning', 'Setup retornou HTML em vez de JSON - tentando extrair redirect URL');
          const redirectMatch = setupData.match(/url['"]?\s*[:=]\s*['"]([^'"]+)['"]/);
          if (redirectMatch) {
            this.addLog('Login', 'success', `URL extraída do HTML: ${redirectMatch[1]}`);
            // Continue with extracted URL
            const setupDataOverride = { success: true, url: redirectMatch[1] };
            Object.assign(setupData || {}, setupDataOverride);
          }
        }
        
        // Se ainda falha, verificar se é um problema de cookies
        const cookies = await this.cookieJar.getCookies(this.baseUrl);
        this.addLog('Login', 'warning', `Cookies ativos: ${cookies.map(c => c.key).join(', ')}`);
        
        if (!setupData?.success) {
          this.addLog('Login', 'error', 'Setup falhou - resposta detalhada', {
            status: setupResp.status,
            data: typeof setupData === 'string' ? setupData.substring(0, 1000) : setupData,
          });
          return { success: false, error: `Setup falhou (HTTP ${setupResp.status})` };
        }
      }
      this.addLog('Login', 'success', `URL de redirecionamento: ${setupData.url}`);

      // Step 4: Navigate to app and extract CoreApiToken
      this.addLog('Login', 'success', 'Passo 4: Entrando na aplicação...');
      const appResp = await this.handlerClient.get(`/${setupData.url}`, {
        headers: { 'Accept': 'text/html', 'X-Requested-With': undefined },
        validateStatus: () => true,
      });

      // Extract CoreApiToken from page HTML
      const tokenMatch = appResp.data?.match(/"CoreApiToken":"([^"]+)"/);
      if (tokenMatch) {
        this.apiToken = tokenMatch[1];
        this.addLog('Login', 'success', 'CoreApiToken extraído com sucesso!');
        
        // Create API client with JWT token
        this.apiClient = axios.create({
          baseURL: this.apiUrl,
          timeout: 30000,
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        });
      } else {
        this.addLog('Login', 'warning', 'CoreApiToken não encontrado - usar apenas handler API');
      }

      this.addLog('Login', 'success', 'Login completo com sucesso!');
      return { success: true };

    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      this.addLog('Login', 'error', `Erro durante login: ${msg}`);
      return { success: false, error: msg };
    }
  }

  /**
   * Obter lista de condomínios via REST API
   */
  async getCondominios(): Promise<ImproxyCondominium[]> {
    try {
      this.addLog('GetCondominios', 'success', 'Obtendo lista de condomínios via REST API...');

      if (!this.apiClient) {
        this.addLog('GetCondominios', 'error', 'API client não inicializado - faça login primeiro');
        return [];
      }

      const resp = await this.apiClient.get('/api/gecond/condominiums');
      const condominios = resp.data;

      if (Array.isArray(condominios)) {
        this.addLog('GetCondominios', 'success', `${condominios.length} condomínios encontrados`);
        return condominios;
      }

      this.addLog('GetCondominios', 'warning', 'Resposta inesperada da API', condominios);
      return [];

    } catch (error) {
      this.addLog('GetCondominios', 'error', `Erro ao obter condomínios: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  /**
   * Obter detalhes completos de um condomínio via REST API
   */
  async getCondominioDetails(condominioId: number): Promise<ImproxyCondominium | null> {
    try {
      if (!this.apiClient) return null;

      const resp = await this.apiClient.get(`/api/gecond/condominiums/${condominioId}`);
      return resp.data;

    } catch (error) {
      this.addLog('GetCondominioDetails', 'error', `Erro ao obter detalhes do condomínio ${condominioId}: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /**
   * Obter ocorrências via Handler API
   */
  async getOcorrencias(): Promise<ImproxyOccurrence[]> {
    try {
      this.addLog('GetOcorrencias', 'success', 'Obtendo ocorrências via Handler API...');

      const resp = await this.handlerClient.get(
        '/App_Modules/applications/control_panel/maintenance/occurrences/handlers/occurrences.ashx',
        { params: { action: '3' }, validateStatus: () => true }
      );

      const data = resp.data;
      if (data?.success && Array.isArray(data.occurrences)) {
        this.addLog('GetOcorrencias', 'success', `${data.occurrences.length} ocorrências encontradas`);
        return data.occurrences;
      }

      this.addLog('GetOcorrencias', 'warning', 'Resposta inesperada', data);
      return [];

    } catch (error) {
      this.addLog('GetOcorrencias', 'error', `Erro ao obter ocorrências: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  /**
   * Obter tipos de ocorrências
   */
  async getOccurrenceTypes(): Promise<any[]> {
    try {
      const resp = await this.handlerClient.get(
        '/App_Modules/applications/control_panel/maintenance/occurrences/handlers/occurrences.ashx',
        { params: { action: '0' }, validateStatus: () => true }
      );

      const data = resp.data;
      if (data?.success && Array.isArray(data.occurrencestypes)) {
        return data.occurrencestypes;
      }
      return [];

    } catch (error) {
      this.addLog('GetOccurrenceTypes', 'error', `Erro: ${error instanceof Error ? error.message : String(error)}`);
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

  getApiToken(): string | null {
    return this.apiToken;
  }
}

/**
 * Sincronizar todos os dados do Improxy
 */
export async function syncImproxyWithAxios(email: string, password: string) {
  const client = new ImproxyClient();

  try {
    // Step 1: Login
    const loginResult = await client.login(email, password);
    if (!loginResult.success) {
      return {
        success: false,
        error: loginResult.error || 'Login falhou - verifique as credenciais',
        logs: client.getLogs(),
        data: { condominios: [], ocorrencias: [], occurrenceTypes: [] },
      };
    }

    // Step 2: Get condominiums
    const condominios = await client.getCondominios();

    // Step 3: Get full details for each condominium
    const condominiosDetails: any[] = [];
    for (const condo of condominios) {
      const details = await client.getCondominioDetails(condo.id);
      if (details) {
        condominiosDetails.push({
          ...condo,
          ...details,
        });
      } else {
        condominiosDetails.push(condo);
      }
    }

    // Step 4: Get occurrences
    const ocorrencias = await client.getOcorrencias();

    // Step 5: Get occurrence types
    const occurrenceTypes = await client.getOccurrenceTypes();

    return {
      success: true,
      data: {
        condominios: condominiosDetails,
        ocorrencias,
        occurrenceTypes,
      },
      logs: client.getLogs(),
      summary: {
        totalCondominios: condominiosDetails.length,
        totalOcorrencias: ocorrencias.length,
        totalOccurrenceTypes: occurrenceTypes.length,
        syncDate: new Date().toISOString(),
      },
    };

  } catch (error) {
    return {
      success: false,
      error: String(error),
      logs: client.getLogs(),
      data: { condominios: [], ocorrencias: [], occurrenceTypes: [] },
    };
  }
}

export { ImproxyClient };
