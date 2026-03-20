import { protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  syncImproxyData,
  cruzarEmailComCondominio,
} from "./improxy";
import { createHistoricoAcao } from "./db";
import { invokeLLM } from "./_core/llm";

export const improxyRouter = router({
  /**
   * Sincronizar dados do Improxy
   */
  sync: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Sincronizar dados do Improxy
        const data = await syncImproxyData(input.email, input.password);

        // Registar ação no histórico
        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "sincronizar_improxy",
          descricao: `Sincronizados ${data.condominios.length} condomínios, ${data.fracoes.length} frações e ${data.ocorrencias.length} ocorrências`,
        });

        return {
          success: true,
          data,
          message: `Sincronização concluída: ${data.condominios.length} condomínios, ${data.fracoes.length} frações, ${data.ocorrencias.length} ocorrências`,
        };
      } catch (error) {
        console.error("Erro ao sincronizar Improxy:", error);
        throw error;
      }
    }),

  /**
   * Cruzar e-mails com condomínios
   */
  cruzarEmails: protectedProcedure
    .input(
      z.object({
        emailAssunto: z.string(),
        emailCorpo: z.string(),
        condominios: z.array(
          z.object({
            nome: z.string(),
            endereco: z.string().optional(),
          })
        ),
      })
    )
    .query(({ input }) => {
      const condominioRelacionado = cruzarEmailComCondominio(
        input.emailAssunto,
        input.emailCorpo,
        input.condominios
      );

      return {
        condominioRelacionado,
        confianca: condominioRelacionado ? "alta" : "baixa",
      };
    }),

  /**
   * Gerar propostas de decisão baseadas em padrões
   */
  gerarPropostas: protectedProcedure
    .input(
      z.object({
        emailAssunto: z.string(),
        emailCorpo: z.string(),
        condominioNome: z.string(),
        ocorrenciasRelacionadas: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Usar LLM para gerar propostas de decisão
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Você é um assistente especializado em gestão de condomínios em Portugal. 
Analise a comunicação recebida e sugira ações concretas que o gestor deve tomar.

IMPORTANTE: Você NUNCA deve tomar decisões sozinho. Apenas sugira ações para validação manual.

Retorne um JSON com:
- acao_recomendada: descrição breve da ação sugerida
- prioridade: (baixa|media|alta|critica)
- prazo_sugerido: dias para agir
- proximos_passos: lista de passos concretos
- riscos: possíveis riscos se não agir
- notas: observações adicionais`,
            },
            {
              role: "user",
              content: `Condomínio: ${input.condominioNome}
Assunto: ${input.emailAssunto}
Conteúdo: ${input.emailCorpo}
${input.ocorrenciasRelacionadas?.length ? `Ocorrências relacionadas: ${input.ocorrenciasRelacionadas.join(", ")}` : ""}`,
            },
          ],
          response_format: {
            type: "json_schema" as const,
            json_schema: {
              name: "proposta_decisao",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  acao_recomendada: { type: "string" },
                  prioridade: { type: "string" },
                  prazo_sugerido: { type: "number" },
                  proximos_passos: { type: "array", items: { type: "string" } },
                  riscos: { type: "array", items: { type: "string" } },
                  notas: { type: "string" },
                },
                required: [
                  "acao_recomendada",
                  "prioridade",
                  "prazo_sugerido",
                  "proximos_passos",
                  "riscos",
                  "notas",
                ],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0]?.message.content;
        if (typeof content === "string") {
          return JSON.parse(content);
        }

        return content;
      } catch (error) {
        console.error("Erro ao gerar propostas:", error);
        throw error;
      }
    }),
});
