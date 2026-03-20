import axios from 'axios';
import { CookieJar } from 'tough-cookie';
import { wrapper } from 'axios-cookiejar-support';

/**
 * Improxy Helper v2 - Versão robusta com cookie jar
 */

const jar = new CookieJar();
const client = wrapper(axios.create({ jar, timeout: 15000 }));

interface ImproxyCondo {
  id: number;
  nome: string;
  endereco?: string;
  contacto?: string;
  dataAtualizacao?: Date;
}

interface ImproxyFracao {
  id: number;
  numero: string;
  proprietario?: string;
  condominioId: number;
}

interface ImproxyOcorrencia {
  id: number;
  tipo: string;
  descricao: string;
  urgencia: 'baixa' | 'media' | 'alta' | 'critica';
  condominioId: number;
  dataCriacao: Date;
}

/**
 * Faz login no Improxy e retorna status
 */
export async function loginToImproxy(email: string, password: string): Promise<boolean> {
  try {
    console.log('[Improxy] Tentando fazer login...');
    
    // Limpar cookies anteriores
    jar.removeAllCookiesSync();

    const response = await client.post(
      'https://admin1.improxy.com/login',
      {
        email,
        password,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'CondoAssist/1.0',
        },
        validateStatus: () => true, // Aceitar qualquer status
      }
    );

    console.log(`[Improxy] Login response status: ${response.status}`);
    
    // Verificar se login foi bem-sucedido
    const isLoggedIn = response.status === 200 || response.status === 302;
    
    if (isLoggedIn) {
      console.log('[Improxy] Login bem-sucedido');
      // Verificar se há cookies
      const cookies = jar.getCookiesSync('https://admin1.improxy.com');
      console.log(`[Improxy] Cookies obtidos: ${cookies.length}`);
    } else {
      console.error(`[Improxy] Login falhou com status ${response.status}`);
      console.error('[Improxy] Response:', response.data);
    }

    return isLoggedIn;
  } catch (error) {
    console.error('[Improxy] Erro ao fazer login:', error);
    throw new Error(`Falha ao fazer login no Improxy: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

/**
 * Extrai IDs de condomínios da página principal
 */
export async function fetchCondominios(): Promise<ImproxyCondo[]> {
  try {
    console.log('[Improxy] Buscando condomínios...');

    const response = await client.get('https://admin1.improxy.com/dashboard', {
      headers: {
        'User-Agent': 'CondoAssist/1.0',
      },
      validateStatus: () => true,
    });

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = response.data;
    console.log(`[Improxy] Recebida página com ${html.length} caracteres`);

    // Padrão simples: procurar por links de condomínios
    // Nota: Isto é genérico e pode precisar ajuste baseado na estrutura real do Improxy
    const condominios: ImproxyCondo[] = [];
    
    // Procurar por padrões como /condominio/123 ou similar
    const condoRegex = /\/condominio\/(\d+)['"]/g;
    let match;
    
    while ((match = condoRegex.exec(html)) !== null) {
      const id = parseInt(match[1]);
      if (!condominios.find(c => c.id === id)) {
        condominios.push({
          id,
          nome: `Condomínio ${id}`,
        });
      }
    }

    console.log(`[Improxy] Encontrados ${condominios.length} condomínios`);
    return condominios;
  } catch (error) {
    console.error('[Improxy] Erro ao buscar condomínios:', error);
    throw new Error(`Falha ao buscar condomínios: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

/**
 * Busca frações de um condomínio
 */
export async function fetchFracoes(condominioId: number): Promise<ImproxyFracao[]> {
  try {
    console.log(`[Improxy] Buscando frações do condomínio ${condominioId}...`);

    const response = await client.get(
      `https://admin1.improxy.com/condominio/${condominioId}/fracoes`,
      {
        headers: {
          'User-Agent': 'CondoAssist/1.0',
        },
        validateStatus: () => true,
      }
    );

    if (response.status !== 200) {
      console.warn(`[Improxy] Status ${response.status} ao buscar frações`);
      return [];
    }

    const html = response.data;
    const fracoes: ImproxyFracao[] = [];

    // Procurar por padrões de frações
    // Nota: Isto é genérico e pode precisar ajuste
    const fracaoRegex = /fracao['"]\s*:\s*['"]([\w\-]+)['"]/g;
    let match;

    while ((match = fracaoRegex.exec(html)) !== null) {
      fracoes.push({
        id: fracoes.length + 1,
        numero: match[1],
        condominioId,
      });
    }

    console.log(`[Improxy] Encontradas ${fracoes.length} frações`);
    return fracoes;
  } catch (error) {
    console.error(`[Improxy] Erro ao buscar frações do condomínio ${condominioId}:`, error);
    return [];
  }
}

/**
 * Busca ocorrências de um condomínio
 */
export async function fetchOcorrencias(condominioId: number): Promise<ImproxyOcorrencia[]> {
  try {
    console.log(`[Improxy] Buscando ocorrências do condomínio ${condominioId}...`);

    const response = await client.get(
      `https://admin1.improxy.com/condominio/${condominioId}/ocorrencias`,
      {
        headers: {
          'User-Agent': 'CondoAssist/1.0',
        },
        validateStatus: () => true,
      }
    );

    if (response.status !== 200) {
      console.warn(`[Improxy] Status ${response.status} ao buscar ocorrências`);
      return [];
    }

    const html = response.data;
    const ocorrencias: ImproxyOcorrencia[] = [];

    // Procurar por padrões de ocorrências
    // Nota: Isto é genérico e pode precisar ajuste
    const ocorrenciaRegex = /ocorrencia['"]\s*:\s*['"]([\w\s]+)['"]/g;
    let match;
    let counter = 1;

    while ((match = ocorrenciaRegex.exec(html)) !== null) {
      ocorrencias.push({
        id: counter++,
        tipo: 'outro',
        descricao: match[1],
        urgencia: 'media',
        condominioId,
        dataCriacao: new Date(),
      });
    }

    console.log(`[Improxy] Encontradas ${ocorrencias.length} ocorrências`);
    return ocorrencias;
  } catch (error) {
    console.error(`[Improxy] Erro ao buscar ocorrências do condomínio ${condominioId}:`, error);
    return [];
  }
}

/**
 * Sincroniza todos os dados do Improxy
 */
export async function syncImproxyData(email: string, password: string) {
  try {
    console.log('[Improxy Sync] Iniciando sincronização...');

    // Fazer login
    const loginSuccess = await loginToImproxy(email, password);
    if (!loginSuccess) {
      throw new Error('Falha ao fazer login no Improxy');
    }

    // Buscar condomínios
    const condominios = await fetchCondominios();
    if (condominios.length === 0) {
      throw new Error('Nenhum condomínio encontrado. Verifique as credenciais.');
    }

    // Buscar frações e ocorrências para cada condomínio
    const fracoes: ImproxyFracao[] = [];
    const ocorrencias: ImproxyOcorrencia[] = [];

    for (const condo of condominios) {
      const condoFracoes = await fetchFracoes(condo.id);
      fracoes.push(...condoFracoes);

      const condoOcorrencias = await fetchOcorrencias(condo.id);
      ocorrencias.push(...condoOcorrencias);
    }

    console.log(`[Improxy Sync] Sincronização concluída: ${condominios.length} condomínios, ${fracoes.length} frações, ${ocorrencias.length} ocorrências`);

    return {
      success: true,
      condominios,
      fracoes,
      ocorrencias,
      message: `Sincronizados ${condominios.length} condomínios, ${fracoes.length} frações e ${ocorrencias.length} ocorrências`,
    };
  } catch (error) {
    console.error('[Improxy Sync] Erro na sincronização:', error);
    throw new Error(`Falha na sincronização do Improxy: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}
