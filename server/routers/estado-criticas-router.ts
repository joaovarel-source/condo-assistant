/**
 * Router de Transição de Estado para Entidades Críticas
 * Obras, Sinistros, Judicial, Inspeções, Faturação
 * 
 * MÁQUINA DE ESTADOS REAL:
 * - Lê estado atual da BD
 * - Valida transição com base no estado real
 * - Atualiza BD com novo estado
 * - Registra auditoria com dadosAntes e dadosDepois reais
 */

import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { validarTransicao } from "../_core/state-machine";
import { registarAuditoria } from "../_core/audit-middleware";
import { getDb } from "../db";
import { obras, sinistros, judicial, inspecoes, faturacao } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

const transicaoSchema = z.object({
  id: z.number().positive("ID deve ser positivo"),
  novoEstado: z.enum(["pendente_externa", "analisado_externamente", "executado"]),
  motivo: z.string().optional(),
});

/**
 * Função auxiliar para transicionar estado de uma entidade
 */
async function transicionarEstadoEntidade(
  tabela: any,
  entidadeId: number,
  novoEstado: string,
  userId: number,
  nomeEntidade: string,
  motivo?: string
) {
  // 1. Obter entidade atual da BD
  const database = await getDb();
  if (!database) throw new Error("Erro ao conectar à base de dados");
  
  const entidadeAtual = await database
    .select()
    .from(tabela)
    .where(eq(tabela.id, entidadeId))
    .limit(1);

  if (!entidadeAtual || entidadeAtual.length === 0) {
    throw new Error(`${nomeEntidade} com ID ${entidadeId} não encontrada`);
  }

  const entidade = entidadeAtual[0];
  const estadoAtual = (entidade.estadoAnalise as string) || "pendente_externa";

  // 2. Validar transição com base no estado REAL
  const validacao = validarTransicao(estadoAtual as any, novoEstado as any);
  if (!validacao.valido) {
    throw new Error(`Transição inválida: ${validacao.erro}`);
  }

  // 3. Atualizar BD com novo estado
  await database
    .update(tabela)
    .set({ estadoAnalise: novoEstado })
    .where(eq(tabela.id, entidadeId));

  // 4. Registar auditoria com dados REAIS antes e depois
  await registarAuditoria({
    userId,
    acao: "estado",
    entidade: nomeEntidade,
    entidadeId,
    dadosAntes: { estadoAnalise: estadoAtual },
    dadosDepois: { estadoAnalise: novoEstado },
    motivo: motivo || "Transição de estado",
  });

  return { sucesso: true, novoEstado, estadoAnterior: estadoAtual };
}

export const estadoCriticasRouter = router({
  /**
   * Transição de estado para Obras
   */
  obras: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        return transicionarEstadoEntidade(
          obras,
          input.id,
          input.novoEstado,
          ctx.user.id,
          "obras",
          input.motivo
        );
      }),
  }),

  /**
   * Transição de estado para Sinistros
   */
  sinistros: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        return transicionarEstadoEntidade(
          sinistros,
          input.id,
          input.novoEstado,
          ctx.user.id,
          "sinistros",
          input.motivo
        );
      }),
  }),

  /**
   * Transição de estado para Judicial
   */
  judicial: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        return transicionarEstadoEntidade(
          judicial,
          input.id,
          input.novoEstado,
          ctx.user.id,
          "judicial",
          input.motivo
        );
      }),
  }),

  /**
   * Transição de estado para Inspeções
   */
  inspecoes: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        return transicionarEstadoEntidade(
          inspecoes,
          input.id,
          input.novoEstado,
          ctx.user.id,
          "inspecoes",
          input.motivo
        );
      }),
  }),

  /**
   * Transição de estado para Faturação
   */
  faturacao: router({
    transicionar: protectedProcedure
      .input(transicaoSchema)
      .mutation(async ({ input, ctx }) => {
        return transicionarEstadoEntidade(
          faturacao,
          input.id,
          input.novoEstado,
          ctx.user.id,
          "faturacao",
          input.motivo
        );
      }),
  }),
});
