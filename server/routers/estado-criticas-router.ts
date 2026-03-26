/**
 * Router de Transição de Estado para Entidades Críticas
 * Obras, Sinistros, Judicial, Inspeções, Faturação
 */

import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { validarTransicao } from "../_core/state-machine";
import { registarAuditoria } from "../_core/audit-middleware";

const transicaoSchema = z.object({
  id: z.number().positive("ID deve ser positivo"),
  novoEstado: z.enum(["pendente_externa", "analisado_externamente", "executado"]),
  motivo: z.string().optional(),
});

export const estadoCriticasRouter = router({
  /**
   * Transição de estado para Obras
   */
  obras: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        const validacao = validarTransicao("pendente_externa", input.novoEstado);
        if (!validacao.valido) {
          throw new Error(`Transição inválida: ${validacao.erro}`);
        }

        await registarAuditoria({
          userId: ctx.user.id,
          acao: "estado",
          entidade: "obras",
          entidadeId: input.id,
          dadosAntes: { estadoAnalise: "pendente_externa" },
          dadosDepois: { estadoAnalise: input.novoEstado },
          motivo: input.motivo || "Transição de estado",
        });

        return { sucesso: true, novoEstado: input.novoEstado };
      }),
  }),

  /**
   * Transição de estado para Sinistros
   */
  sinistros: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        const validacao = validarTransicao("pendente_externa", input.novoEstado);
        if (!validacao.valido) {
          throw new Error(`Transição inválida: ${validacao.erro}`);
        }

        await registarAuditoria({
          userId: ctx.user.id,
          acao: "estado",
          entidade: "sinistros",
          entidadeId: input.id,
          dadosAntes: { estadoAnalise: "pendente_externa" },
          dadosDepois: { estadoAnalise: input.novoEstado },
          motivo: input.motivo || "Transição de estado",
        });

        return { sucesso: true, novoEstado: input.novoEstado };
      }),
  }),

  /**
   * Transição de estado para Judicial
   */
  judicial: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        const validacao = validarTransicao("pendente_externa", input.novoEstado);
        if (!validacao.valido) {
          throw new Error(`Transição inválida: ${validacao.erro}`);
        }

        await registarAuditoria({
          userId: ctx.user.id,
          acao: "estado",
          entidade: "judicial",
          entidadeId: input.id,
          dadosAntes: { estadoAnalise: "pendente_externa" },
          dadosDepois: { estadoAnalise: input.novoEstado },
          motivo: input.motivo || "Transição de estado",
        });

        return { sucesso: true, novoEstado: input.novoEstado };
      }),
  }),

  /**
   * Transição de estado para Inspeções
   */
  inspecoes: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        const validacao = validarTransicao("pendente_externa", input.novoEstado);
        if (!validacao.valido) {
          throw new Error(`Transição inválida: ${validacao.erro}`);
        }

        await registarAuditoria({
          userId: ctx.user.id,
          acao: "estado",
          entidade: "inspecoes",
          entidadeId: input.id,
          dadosAntes: { estadoAnalise: "pendente_externa" },
          dadosDepois: { estadoAnalise: input.novoEstado },
          motivo: input.motivo || "Transição de estado",
        });

        return { sucesso: true, novoEstado: input.novoEstado };
      }),
  }),

  /**
   * Transição de estado para Faturação
   */
  faturacao: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        const validacao = validarTransicao("pendente_externa", input.novoEstado);
        if (!validacao.valido) {
          throw new Error(`Transição inválida: ${validacao.erro}`);
        }

        await registarAuditoria({
          userId: ctx.user.id,
          acao: "estado",
          entidade: "faturacao",
          entidadeId: input.id,
          dadosAntes: { estadoAnalise: "pendente_externa" },
          dadosDepois: { estadoAnalise: input.novoEstado },
          motivo: input.motivo || "Transição de estado",
        });

        return { sucesso: true, novoEstado: input.novoEstado };
      }),
  }),
});
