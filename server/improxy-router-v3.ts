import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import { syncImproxyWithPlaywright } from './improxy-playwright';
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
        const result = await syncImproxyWithPlaywright(input.email, input.password);
        
        if (!result.success) {
          return {
            success: false,
            error: result.error,
            logs: result.logs,
          };
        }

        // Analisar dados com IA
        const analysisPrompt = `
Analise os seguintes dados do Improxy e forneça um resumo:

Condomínios: ${JSON.stringify(result.data?.condominios, null, 2)}
Frações: ${JSON.stringify(result.data?.fracoes, null, 2)}
Ocorrências: ${JSON.stringify(result.data?.ocorrencias, null, 2)}

Forneça:
1. Número total de condomínios, frações e ocorrências
2. Principais problemas identificados
3. Recomendações de ações
`;

        const analysis = await invokeLLM({
          messages: [
            {
              role: 'system',
              content: 'Você é um assistente de gestão de condomínios especializado em análise de dados.',
            },
            {
              role: 'user',
              content: analysisPrompt,
            },
          ],
        });

        return {
          success: true,
          data: result.data,
          analysis: analysis.choices[0]?.message.content,
          logs: result.logs,
          logsText: (result.logs as any).map((log: any) => 
            `[${log.timestamp}] [${log.step}] ${log.status.toUpperCase()}: ${log.details}`
          ).join('\n'),
        };
      } catch (error) {
        return {
          success: false,
          error: String(error),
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
