import { protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  listGmailMessages,
  extractSubject,
  extractFrom,
  extractBody,
  syncGmailMessages,
} from "./gmail-v2";
import { createComunicacao, createHistoricoAcao } from "./db";
import { getOAuthToken } from "./db-oauth";
import { invokeLLM } from "./_core/llm";

/**
 * Retry logic com exponential backoff
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      console.warn(`[Retry] Tentativa ${attempt + 1}/${maxRetries} falhou:`, lastError.message);
      
      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        console.log(`[Retry] Aguardando ${delay}ms antes de tentar novamente...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError || new Error('Todas as tentativas falharam');
}

export const gmailRouterV2 = router({
  /**
   * Sincronizar e-mails do Gmail com retry logic
   */
  sync: protectedProcedure
    .input(
      z.object({
        syncType: z.enum(['all', 'unread']).default('unread'),
        periodMonths: z.number().default(3),
        condominioId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const startTime = Date.now();
      
      try {
        console.log(`[Gmail Sync] Iniciando sincronização para usuário ${ctx.user.id}`);
        
        // Obter token de acesso do Gmail
        const oauthToken = await getOAuthToken(ctx.user.id, "gmail");
        if (!oauthToken) {
          return {
            success: false,
            error: "Gmail não está configurado. Faça login com Gmail primeiro.",
            configured: false,
            syncedCount: 0,
          };
        }

        // Sincronizar com retry logic
        const messages = await retryWithBackoff(
          () => syncGmailMessages(
            oauthToken.accessToken,
            input.syncType,
            input.periodMonths
          ),
          3,
          2000
        );

        let syncedCount = 0;
        const errors: string[] = [];

        // Processar cada e-mail
        for (const syncedMsg of messages) {
          try {
            const assunto = syncedMsg.assunto;
            const corpo = syncedMsg.corpo;
            const remetente = syncedMsg.remetente;

            // Analisar e-mail com IA
            let informacoesExtraidas = null;
            try {
              const analysis = await invokeLLM({
                messages: [
                  {
                    role: "system",
                    content: `Você é um assistente especializado em gestão de condomínios. Analise o seguinte e-mail e extraia informações-chave.
                  
Retorne um JSON com:
- categoria: (obra|quota|reclamacao|fornecedor|assembleia|outro)
- urgencia: (baixa|media|alta|critica)
- resumo: resumo breve
- palavras_chave: lista de palavras-chave`,
                  },
                  {
                    role: "user",
                    content: `Assunto: ${assunto}\n\nCorpo: ${corpo}`,
                  },
                ],
                response_format: {
                  type: "json_schema" as const,
                  json_schema: {
                    name: "email_analysis",
                    strict: true,
                    schema: {
                      type: "object",
                      properties: {
                        categoria: { type: "string" },
                        urgencia: { type: "string" },
                        resumo: { type: "string" },
                        palavras_chave: { type: "array", items: { type: "string" } },
                      },
                      required: ["categoria", "urgencia", "resumo", "palavras_chave"],
                      additionalProperties: false,
                    },
                  },
                },
              });

              const content = analysis.choices[0]?.message.content;
              if (typeof content === "string") {
                informacoesExtraidas = JSON.parse(content);
              }
            } catch (error) {
              console.warn(`[Gmail] Erro ao analisar e-mail com IA:`, error);
            }

            // Criar comunicação na base de dados
            await createComunicacao({
              userId: ctx.user.id,
              condominioId: input.condominioId,
              assunto,
              corpo,
              remetente,
              tipo: "email_recebido",
              gmailId: syncedMsg.gmailId,
              dataRecepcao: syncedMsg.dataRecepcao,
              urgencia: (informacoesExtraidas?.urgencia || "media") as any,
              informacoesExtraidas,
            });

            syncedCount++;
          } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
            console.error(`[Gmail] Erro ao processar e-mail:`, errorMsg);
            errors.push(errorMsg);
          }
        }

        // Registar ação no histórico
        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "sincronizar_gmail",
          descricao: `Sincronizados ${syncedCount} e-mails do Gmail (${input.syncType === 'all' ? `últimos ${input.periodMonths} meses` : 'não lidos'})`,
        });

        const duration = Date.now() - startTime;
        console.log(`[Gmail Sync] Concluída em ${duration}ms: ${syncedCount} e-mails sincronizados`);

        return {
          success: true,
          configured: true,
          syncType: input.syncType,
          syncedCount,
          totalMessages: messages.length,
          errors: errors.length > 0 ? errors : undefined,
          duration,
          message: input.syncType === 'all' 
            ? `${syncedCount} e-mail(is) dos últimos ${input.periodMonths} meses sincronizado(s) com sucesso`
            : `${syncedCount} e-mail(is) não lido(s) sincronizado(s) com sucesso`,
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
        console.error(`[Gmail Sync] Erro fatal:`, errorMsg);
        
        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "sincronizar_gmail_erro",
          descricao: `Erro na sincronização do Gmail: ${errorMsg}`,
        });

        return {
          success: false,
          configured: true,
          syncedCount: 0,
          error: errorMsg,
          duration: Date.now() - startTime,
        };
      }
    }),

  /**
   * Obter status de configuração do Gmail
   */
  getStatus: protectedProcedure.query(async ({ ctx }) => {
    try {
      const oauthToken = await getOAuthToken(ctx.user.id, "gmail");
      return {
        configured: !!oauthToken,
        provider: "gmail",
        lastSync: oauthToken?.updatedAt,
        hasRefreshToken: !!oauthToken?.refreshToken,
      };
    } catch (error) {
      console.error("[Gmail Status] Erro ao obter status:", error);
      return {
        configured: false,
        provider: "gmail",
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  }),

  /**
   * Testar conexão com Gmail
   */
  testConnection: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const oauthToken = await getOAuthToken(ctx.user.id, "gmail");
      if (!oauthToken) {
        return {
          success: false,
          error: "Gmail não está configurado",
        };
      }

      // Tentar buscar 1 e-mail não lido
      const messages = await listGmailMessages(
        oauthToken.accessToken,
        "is:unread",
        1
      );

      return {
        success: true,
        configured: true,
        messagesFound: messages.length,
        message: "Conexão com Gmail bem-sucedida",
      };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error("[Gmail Test] Erro na conexão:", errorMsg);
      return {
        success: false,
        configured: false,
        error: errorMsg,
      };
    }
  }),
});
