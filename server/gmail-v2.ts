import axios from "axios";

/**
 * Gmail API Helper v2 - Versão robusta com suporte a refresh tokens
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

/**
 * Decodifica base64url corretamente (Gmail usa base64url)
 */
export function decodeBase64Url(str: string): string {
  try {
    // Converter base64url para base64 padrão
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    
    // Adicionar padding se necessário
    const padding = 4 - (base64.length % 4);
    if (padding !== 4) {
      base64 += '='.repeat(padding);
    }
    
    return Buffer.from(base64, 'base64').toString('utf-8');
  } catch (error) {
    console.error('Erro ao decodificar base64url:', error);
    return '';
  }
}

/**
 * Extrai o corpo de uma mensagem do Gmail (suporta multipart)
 */
export function extractBody(message: GmailMessage): string {
  try {
    const payload = message.payload;
    if (!payload) return '';

    // Função recursiva para procurar partes de texto
    const findTextPart = (parts: any[]): string => {
      for (const part of parts) {
        // Se encontrar text/plain, retornar
        if (part.mimeType === 'text/plain' && part.body?.data) {
          return decodeBase64Url(part.body.data);
        }
        
        // Se encontrar text/html como fallback
        if (part.mimeType === 'text/html' && part.body?.data) {
          return decodeBase64Url(part.body.data);
        }
        
        // Se tem subpartes, procurar recursivamente
        if (part.parts && Array.isArray(part.parts)) {
          const result = findTextPart(part.parts);
          if (result) return result;
        }
      }
      return '';
    };

    // Se a mensagem tem partes (multipart)
    if (payload.parts && Array.isArray(payload.parts)) {
      const textContent = findTextPart(payload.parts);
      if (textContent) return textContent;
    }

    // Se a mensagem é simples (sem partes)
    if (payload.body?.data) {
      return decodeBase64Url(payload.body.data);
    }

    return '';
  } catch (error) {
    console.error('Erro ao extrair corpo da mensagem:', error);
    return '';
  }
}

/**
 * Extrai o assunto de uma mensagem do Gmail
 */
export function extractSubject(message: GmailMessage): string {
  const headers = message.payload?.headers || [];
  const subjectHeader = headers.find(h => h.name === 'Subject');
  return subjectHeader?.value || '(Sem assunto)';
}

/**
 * Extrai o remetente de uma mensagem do Gmail
 */
export function extractFrom(message: GmailMessage): string {
  const headers = message.payload?.headers || [];
  const fromHeader = headers.find(h => h.name === 'From');
  return fromHeader?.value || 'Desconhecido';
}

/**
 * Extrai a data de uma mensagem do Gmail
 */
export function extractDate(message: GmailMessage): Date {
  try {
    return new Date(parseInt(message.internalDate));
  } catch {
    return new Date();
  }
}

/**
 * Lista e-mails do Gmail com tratamento de erros robusto
 */
export async function listGmailMessages(
  accessToken: string,
  query?: string,
  maxResults = 10
): Promise<GmailMessage[]> {
  try {
    const params = new URLSearchParams({
      maxResults: Math.min(maxResults, 100).toString(),
      ...(query && { q: query }),
    });

    const response = await axios.get(
      `https://www.googleapis.com/gmail/v1/users/me/messages?${params}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'User-Agent': 'CondoAssist/1.0',
        },
        timeout: 10000,
      }
    );

    const messageIds = response.data.messages || [];
    console.log(`[Gmail] Encontrados ${messageIds.length} e-mails com query: ${query || 'nenhuma'}`);

    // Buscar detalhes de cada mensagem com limite de concorrência
    const messages: GmailMessage[] = [];
    const batchSize = 5;
    
    for (let i = 0; i < messageIds.length; i += batchSize) {
      const batch = messageIds.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map((msg: any) => getGmailMessage(accessToken, msg.id).catch(err => {
          console.error(`Erro ao obter mensagem ${msg.id}:`, err.message);
          return null;
        }))
      );
      messages.push(...batchResults.filter(m => m !== null));
    }

    console.log(`[Gmail] Obtidos ${messages.length} e-mails com sucesso`);
    return messages;
  } catch (error) {
    console.error('[Gmail] Erro ao listar mensagens:', error);
    throw new Error(`Falha ao listar e-mails do Gmail: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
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
          'User-Agent': 'CondoAssist/1.0',
        },
        params: {
          format: 'full',
        },
        timeout: 10000,
      }
    );
    return response.data;
  } catch (error) {
    console.error(`[Gmail] Erro ao obter mensagem ${messageId}:`, error);
    throw error;
  }
}

/**
 * Verifica se um token está expirado
 */
export function isTokenExpired(expiresAt: Date | null | undefined): boolean {
  if (!expiresAt) return true;
  return new Date() >= new Date(expiresAt);
}

/**
 * Interface para token OAuth
 */
export interface OAuthToken {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  scope?: string;
}

/**
 * Sincroniza e-mails do Gmail com tratamento robusto de erros
 */
export async function syncGmailMessages(
  accessToken: string,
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
    // Construir query baseada no tipo de sincronização
    let query = 'is:unread';
    let maxResults = 20;
    
    if (syncType === 'all') {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - periodMonths);
      const formattedDate = startDate.toISOString().split('T')[0];
      query = `after:${formattedDate}`;
      maxResults = 100;
    }

    console.log(`[Gmail Sync] Iniciando sincronização (tipo: ${syncType}, período: ${periodMonths}m)`);

    const messages = await listGmailMessages(accessToken, query, maxResults);

    const syncedMessages = messages.map(msg => ({
      gmailId: msg.id,
      assunto: extractSubject(msg),
      corpo: extractBody(msg),
      remetente: extractFrom(msg),
      dataRecepcao: extractDate(msg),
    }));

    console.log(`[Gmail Sync] Sincronizados ${syncedMessages.length} e-mails com sucesso`);

    return syncedMessages;
  } catch (error) {
    console.error('[Gmail Sync] Erro ao sincronizar mensagens:', error);
    throw new Error(`Falha na sincronização do Gmail: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}
