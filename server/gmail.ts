import axios from "axios";

/**
 * Gmail API Helper
 * Utiliza a API do Gmail para ler e-mails do utilizador
 */

interface GmailMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  internalDate: string;
  payload?: {
    headers: Array<{ name: string; value: string }>;
    parts?: Array<{
      mimeType: string;
      body: { data?: string };
      parts?: any[];
    }>;
    body?: { data?: string };
  };
}

interface GmailProfile {
  emailAddress: string;
  messagesTotal: number;
  threadsTotal: number;
  historyId: string;
}

/**
 * Obtém o perfil do utilizador do Gmail
 */
export async function getGmailProfile(accessToken: string): Promise<GmailProfile> {
  try {
    const response = await axios.get("https://www.googleapis.com/gmail/v1/users/me/profile", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erro ao obter perfil do Gmail:", error);
    throw error;
  }
}

/**
 * Lista e-mails do Gmail com query opcional
 */
export async function listGmailMessages(
  accessToken: string,
  query?: string,
  maxResults = 10
): Promise<GmailMessage[]> {
  try {
    const params = new URLSearchParams({
      maxResults: maxResults.toString(),
      ...(query && { q: query }),
    });

    const response = await axios.get(
      `https://www.googleapis.com/gmail/v1/users/me/messages?${params}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    const messageIds = response.data.messages || [];

    // Buscar detalhes de cada mensagem
    const messages = await Promise.all(
      messageIds.map((msg: { id: string }) => getGmailMessage(accessToken, msg.id))
    );

    return messages;
  } catch (error) {
    console.error("Erro ao listar mensagens do Gmail:", error);
    throw error;
  }
}

/**
 * Obtém detalhes de uma mensagem específica do Gmail
 */
export async function getGmailMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  try {
    const response = await axios.get(
      `https://www.googleapis.com/gmail/v1/users/me/messages/${messageId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          format: "full",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(`Erro ao obter mensagem ${messageId} do Gmail:`, error);
    throw error;
  }
}

/**
 * Extrai o assunto de uma mensagem do Gmail
 */
export function extractSubject(message: GmailMessage): string {
  const headers = message.payload?.headers || [];
  const subjectHeader = headers.find(h => h.name === "Subject");
  return subjectHeader?.value || "(Sem assunto)";
}

/**
 * Extrai o remetente de uma mensagem do Gmail
 */
export function extractFrom(message: GmailMessage): string {
  const headers = message.payload?.headers || [];
  const fromHeader = headers.find(h => h.name === "From");
  return fromHeader?.value || "Desconhecido";
}

/**
 * Extrai o corpo de uma mensagem do Gmail
 */
export function extractBody(message: GmailMessage): string {
  try {
    const payload = message.payload;
    if (!payload) return "";

    // Se a mensagem tem partes (multipart)
    if (payload.parts) {
      const textPart = payload.parts.find(p => p.mimeType === "text/plain");
      if (textPart?.body?.data) {
        return Buffer.from(textPart.body.data, "base64").toString("utf-8");
      }
    }

    // Se a mensagem é simples
    if (payload.body?.data) {
      return Buffer.from(payload.body.data, "base64").toString("utf-8");
    }

    return "";
  } catch (error) {
    console.error("Erro ao extrair corpo da mensagem:", error);
    return "";
  }
}

/**
 * Sincroniza e-mails do Gmail com a base de dados
 * syncType: 'all' para todos, 'unread' para nao lidos
 * periodMonths: meses a sincronizar (para 'all')
 */
export async function syncGmailMessages(
  accessToken: string,
  userId: number,
  condominioId?: number,
  syncType: 'all' | 'unread' = 'unread',
  periodMonths: number = 3
): Promise<
  Array<{
    gmailId: string;
    assunto: string;
    corpo: string;
    remetente: string;
    dataRecepcao: Date;
  }>
> {
  try {
    // Construir query baseada no tipo de sincronizacao
    let query = 'is:unread';
    
    if (syncType === 'all') {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - periodMonths);
      const formattedDate = startDate.toISOString().split('T')[0];
      query = `after:${formattedDate}`;
    }

    const messages = await listGmailMessages(accessToken, query, 100);

    const syncedMessages = messages.map(msg => ({
      gmailId: msg.id,
      assunto: extractSubject(msg),
      corpo: extractBody(msg),
      remetente: extractFrom(msg),
      dataRecepcao: new Date(parseInt(msg.internalDate)),
    }));

    return syncedMessages;
  } catch (error) {
    console.error("Erro ao sincronizar mensagens do Gmail:", error);
    throw error;
  }
}

/**
 * Obtém o token de acesso do Gmail do contexto do utilizador
 * (Nota: Isto é um placeholder - a implementação real dependerá de como
 * você armazena e gerencia os tokens OAuth)
 */
export async function getGmailAccessToken(userId: number): Promise<string | null> {
  // TODO: Implementar armazenamento e recuperação de tokens OAuth
  // Por enquanto, retorna null
  return null;
}
