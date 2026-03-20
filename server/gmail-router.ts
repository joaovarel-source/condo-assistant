import { protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  listGmailMessages,
  extractSubject,
  extractFrom,
  extractBody,
} from "./gmail";
import { createComunicacao, createHistoricoAcao } from "./db";
import { getOAuthToken } from "./db-oauth";
import { invokeLLM } from "./_core/llm";

export const gmailRouter = router({
  /**
   * Sincronizar todos os e-mails (primeira sincronização) ou apenas não lidos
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
      try {
        const oauthToken = await getOAuthToken(ctx.user.id, "gmail");
        if (!oauthToken) {
          throw new Error("Gmail não está configurado. Faça login com Gmail primeiro.");
        }

        // Construir query baseada no tipo de sincronização
        let query = 'is:unread';
        let maxResults = 20;
        
        if (input.syncType === 'all') {
          const startDate = new Date();
          startDate.setMonth(startDate.getMonth() - input.periodMonths);
          const formattedDate = startDate.toISOString().split('T')[0];
          query = `after:${formattedDate}`;
          maxResults = 100; // Mais resultados para sincronização completa
        }

        const messages = await listGmailMessages(
          oauthToken.accessToken,
          query,
          maxResults
        );

        let syncedCount = 0;

        for (const message of messages) {
          const assunto = extractSubject(message);
          const corpo = extractBody(message);
          const remetente = extractFrom(message);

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
            console.error("Erro ao analisar e-mail com IA:", error);
          }

          try {
            await createComunicacao({
              userId: ctx.user.id,
              condominioId: input.condominioId,
              assunto,
              corpo,
              remetente,
              tipo: "email_recebido",
              gmailId: message.id,
              dataRecepcao: new Date(parseInt(message.internalDate)),
              urgencia: (informacoesExtraidas?.urgencia || "media") as any,
              informacoesExtraidas,
            });

            syncedCount++;
          } catch (error) {
            console.error("Erro ao criar comunicação:", error);
          }
        }

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "sincronizar_gmail",
          descricao: `Sincronizados ${syncedCount} e-mails do Gmail (${input.syncType === 'all' ? `últimos ${input.periodMonths} meses` : 'não lidos'})`,
        });

        return {
          success: true,
          syncType: input.syncType,
          syncedCount,
          message: input.syncType === 'all' 
            ? `${syncedCount} e-mail(is) dos últimos ${input.periodMonths} meses sincronizado(s) com sucesso`
            : `${syncedCount} e-mail(is) não lido(s) sincronizado(s) com sucesso`,
        };
      } catch (error) {
        console.error("Erro ao sincronizar Gmail:", error);
        throw error;
      }
    }),

  /**
   * Sincronizar e-mails não lidos do Gmail (compatibilidade)
   */
  syncUnread: protectedProcedure
    .input(
      z.object({
        condominioId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Obter token de acesso do Gmail
        const oauthToken = await getOAuthToken(ctx.user.id, "gmail");
        if (!oauthToken) {
          throw new Error("Gmail não está configurado. Faça login com Gmail primeiro.");
        }

        // Buscar e-mails não lidos
        const messages = await listGmailMessages(
          oauthToken.accessToken,
          "is:unread",
          20
        );

        let syncedCount = 0;

        // Processar cada e-mail
        for (const message of messages) {
          const assunto = extractSubject(message);
          const corpo = extractBody(message);
          const remetente = extractFrom(message);

          // Analisar e-mail com IA para extrair informações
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
            console.error("Erro ao analisar e-mail com IA:", error);
          }

          // Criar comunicação na base de dados
          try {
            await createComunicacao({
              userId: ctx.user.id,
              condominioId: input.condominioId,
              assunto,
              corpo,
              remetente,
              tipo: "email_recebido",
              gmailId: message.id,
              dataRecepcao: new Date(parseInt(message.internalDate)),
              urgencia: (informacoesExtraidas?.urgencia || "media") as any,
              informacoesExtraidas,
            });

            syncedCount++;
          } catch (error) {
            console.error("Erro ao criar comunicação:", error);
          }
        }

        // Registar ação no histórico
        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "sincronizar_gmail",
          descricao: `Sincronizados ${syncedCount} e-mails do Gmail`,
        });

        return {
          success: true,
          syncedCount,
          message: `${syncedCount} e-mail(is) sincronizado(s) com sucesso`,
        };
      } catch (error) {
        console.error("Erro ao sincronizar Gmail:", error);
        throw error;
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
      };
    } catch (error) {
      console.error("Erro ao obter status do Gmail:", error);
      return {
        configured: false,
        provider: "gmail",
      };
    }
  }),
});
