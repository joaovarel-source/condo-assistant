import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import { syncImproxyWithAxios } from './improxy-axios';
import { invokeLLM } from './_core/llm';

export const improxyRouterV3 = router({
  sync: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await syncImproxyWithAxios(input.email, input.password);
        
        if (!result.success) {
          return {
            success: false as const,
            error: result.error,
            logs: result.logs,
          };
        }

        // Preparar resumo dos dados para análise IA
        const condominiosSummary = result.data.condominios.map((c: any) => ({
          id: c.id,
          code: c.code,
          name: c.name,
          vatNumber: c.vatNumber,
          address: c.address,
        }));

        const ocorrenciasSummary = result.data.ocorrencias.map((o: any) => ({
          id: o.id,
          condominium_id: o.condominium_id,
          subject: o.subject,
          description: o.description,
          start_date: o.start_date,
          close_date: o.close_date,
          type_description: o.type_description,
          reported_by: o.reported_by?.map((r: any) => r.name).join(', '),
        }));

        // Analisar dados com IA
        const analysisPrompt = `
Analise os seguintes dados do Improxy (plataforma de gestão de condomínios) e forneça um resumo executivo em português:

CONDOMÍNIOS (${condominiosSummary.length} total):
${JSON.stringify(condominiosSummary.slice(0, 10), null, 2)}
${condominiosSummary.length > 10 ? `... e mais ${condominiosSummary.length - 10} condomínios` : ''}

OCORRÊNCIAS (${ocorrenciasSummary.length} total):
${JSON.stringify(ocorrenciasSummary, null, 2)}

TIPOS DE OCORRÊNCIAS: ${JSON.stringify(result.data.occurrenceTypes, null, 2)}

Forneça:
1. Resumo geral dos dados sincronizados
2. Ocorrências abertas que precisam de atenção urgente
3. Condomínios com mais problemas
4. Recomendações de ações prioritárias
5. Alertas importantes
`;

        const analysis = await invokeLLM({
          messages: [
            {
              role: 'system',
              content: 'És um assistente especializado em gestão de condomínios em Portugal. Analisa dados e fornece recomendações práticas. Responde sempre em português europeu.',
            },
            {
              role: 'user',
              content: analysisPrompt,
            },
          ],
        });

        return {
          success: true as const,
          data: result.data,
          summary: result.summary,
          analysis: analysis.choices[0]?.message.content || 'Análise não disponível',
          logs: result.logs,
        };
      } catch (error) {
        return {
          success: false as const,
          error: String(error),
          logs: [],
        };
      }
    }),

  getStatus: protectedProcedure.query(async () => {
    return {
      configured: false,
      lastSync: null,
      nextSync: null,
    };
  }),

  getLogs: protectedProcedure.query(async () => {
    return {
      logs: [],
    };
  }),
});
