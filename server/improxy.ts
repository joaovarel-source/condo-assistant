import axios from "axios";
import * as cheerio from "cheerio";

/**
 * Improxy Integration Helper
 * Extrai dados de condomínios, frações e ocorrências do Improxy
 */

const IMPROXY_BASE_URL = "https://admin1.improxy.com";

interface ImproxyCookie {
  name: string;
  value: string;
}

/**
 * Faz login no Improxy e retorna os cookies de sessão
 */
export async function loginToImproxy(
  email: string,
  password: string
): Promise<string> {
  try {
    const response = await axios.post(
      `${IMPROXY_BASE_URL}/App_Modules/core/login/login.php`,
      {
        email,
        password,
      },
      {
        withCredentials: true,
      }
    );

    // Extrair cookie de sessão
    const setCookieHeader = response.headers["set-cookie"];
    if (setCookieHeader) {
      return Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
    }

    return "";
  } catch (error) {
    console.error("Erro ao fazer login no Improxy:", error);
    throw error;
  }
}

/**
 * Obtém a lista de condomínios
 */
export async function getCondominiosFromImproxy(sessionCookie: string) {
  try {
    const response = await axios.get(`${IMPROXY_BASE_URL}/`, {
      headers: {
        Cookie: sessionCookie,
      },
    });

    const $ = cheerio.load(response.data);
    const condominios: any[] = [];

    // Procurar por elementos que contenham informações de condomínios
    // A estrutura exata depende do layout do Improxy
    $("table tr").each((index: number, element: any) => {
      const cells = $(element).find("td");
      if (cells.length > 0) {
        const condominio = {
          nome: $(cells[0]).text().trim(),
          endereco: $(cells[1])?.text().trim(),
          cidade: $(cells[2])?.text().trim(),
          fracoes: parseInt($(cells[3])?.text().trim() || "0"),
        };

        if (condominio.nome) {
          condominios.push(condominio);
        }
      }
    });

    return condominios;
  } catch (error) {
    console.error("Erro ao obter condomínios do Improxy:", error);
    throw error;
  }
}

/**
 * Obtém as frações de um condomínio específico
 */
export async function getFracoesFromImproxy(
  sessionCookie: string,
  condominioId: string
) {
  try {
    const response = await axios.get(
      `${IMPROXY_BASE_URL}/App_Modules/condominios/fracoes.php?id=${condominioId}`,
      {
        headers: {
          Cookie: sessionCookie,
        },
      }
    );

    const $ = cheerio.load(response.data);
    const fracoes: any[] = [];

    $("table tr").each((index: number, element: any) => {      const cells = $(element).find("td");
      if (cells.length > 0) {
        const fracao = {
          numero: $(cells[0]).text().trim(),
          andar: $(cells[1])?.text().trim(),
          proprietario: $(cells[2])?.text().trim(),
          email: $(cells[3])?.text().trim(),
          telefone: $(cells[4])?.text().trim(),
          quotaParte: parseFloat($(cells[5])?.text().trim() || "0"),
        };

        if (fracao.numero) {
          fracoes.push(fracao);
        }
      }
    });

    return fracoes;
  } catch (error) {
    console.error("Erro ao obter frações do Improxy:", error);
    throw error;
  }
}

/**
 * Obtém as ocorrências/avisos de um condomínio
 */
export async function getOcorrenciasFromImproxy(
  sessionCookie: string,
  condominioId: string
) {
  try {
    const response = await axios.get(
      `${IMPROXY_BASE_URL}/App_Modules/condominios/ocorrencias.php?id=${condominioId}`,
      {
        headers: {
          Cookie: sessionCookie,
        },
      }
    );

    const $ = cheerio.load(response.data);
    const ocorrencias: any[] = [];

    $("table tr").each((index: number, element: any) => {
      const cells = $(element).find("td");
      if (cells.length > 0) {
        const ocorrencia = {
          titulo: $(cells[0]).text().trim(),
          descricao: $(cells[1])?.text().trim(),
          tipo: $(cells[2])?.text().trim(),
          data: $(cells[3])?.text().trim(),
          status: $(cells[4])?.text().trim(),
        };

        if (ocorrencia.titulo) {
          ocorrencias.push(ocorrencia);
        }
      }
    });

    return ocorrencias;
  } catch (error) {
    console.error("Erro ao obter ocorrências do Improxy:", error);
    throw error;
  }
}

/**
 * Sincroniza todos os dados do Improxy para a base de dados
 */
export async function syncImproxyData(email: string, password: string) {
  try {
    // 1. Fazer login
    const sessionCookie = await loginToImproxy(email, password);
    if (!sessionCookie) {
      throw new Error("Falha ao obter sessão do Improxy");
    }

    // 2. Obter condomínios
    const condominios = await getCondominiosFromImproxy(sessionCookie);

    // 3. Para cada condomínio, obter frações e ocorrências
    const syncedData = {
      condominios: condominios,
      fracoes: [] as any[],
      ocorrencias: [] as any[],
    };

    for (const condominio of condominios) {
      // Obter frações
      const fracoes = await getFracoesFromImproxy(sessionCookie, condominio.nome);
      syncedData.fracoes.push(...fracoes);

      // Obter ocorrências
      const ocorrencias = await getOcorrenciasFromImproxy(
        sessionCookie,
        condominio.nome
      );
      syncedData.ocorrencias.push(...ocorrencias);
    }

    return syncedData;
  } catch (error) {
    console.error("Erro ao sincronizar dados do Improxy:", error);
    throw error;
  }
}

/**
 * Faz cruzamento entre e-mails do Gmail e dados do Improxy
 * Identifica qual condomínio está relacionado com cada e-mail
 */
export function cruzarEmailComCondominio(
  emailAssunto: string,
  emailCorpo: string,
  condominios: Array<{ nome: string; endereco?: string }>
): string | null {
  const textoCompleto = `${emailAssunto} ${emailCorpo}`.toLowerCase();

  for (const condominio of condominios) {
    const nomeCondominio = condominio.nome.toLowerCase();
    const endereco = condominio.endereco?.toLowerCase() || "";

    // Verificar se o nome do condomínio aparece no e-mail
    if (textoCompleto.includes(nomeCondominio)) {
      return condominio.nome;
    }

    // Verificar se o endereço aparece no e-mail
    if (endereco && textoCompleto.includes(endereco)) {
      return condominio.nome;
    }
  }

  return null;
}
