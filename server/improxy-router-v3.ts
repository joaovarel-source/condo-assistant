import { z } from 'zod';
import { protectedProcedure, router } from './_core/trpc';
import { syncImproxyWithAxios } from './improxy-axios';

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

        // MODO MANUAL PURO: Devolver apenas dados brutos e contadores
        // Sem análise automática, sem recomendações, sem interpretação
        
        return {
          success: true as const,
          data: result.data,
          summary: {
            condominios_count: result.data.condominios?.length || 0,
            ocorrencias_count: result.data.ocorrencias?.length || 0,
            occurrence_types_count: result.data.occurrenceTypes?.length || 0,
            sync_timestamp: new Date().toISOString(),
          },
          logs: result.logs,
          // REMOVIDO: analysis field - não fazer análise automática
          // REMOVIDO: invokeLLM call - não usar IA para gerar resumos ou recomendações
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
