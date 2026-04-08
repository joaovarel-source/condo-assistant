import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { quotaExtra } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { getDb } from "../db";

export const quotaExtraRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');
    const result = await db
      .select({
        id: quotaExtra.id,
        condominioId: quotaExtra.condominioId,
        descricao: quotaExtra.descricao,
        motivo: quotaExtra.motivo,
        valorTotal: quotaExtra.valorTotal,
        valorPorFracao: quotaExtra.valorPorFracao,
        numeroPrestacoes: quotaExtra.numeroPrestacoes,
        valorPrestacao: quotaExtra.valorPrestacao,
        dataInicio: quotaExtra.dataInicio,
        dataFim: quotaExtra.dataFim,
        dataAprovacao: quotaExtra.dataAprovacao,
        assembleiaId: quotaExtra.assembleiaId,
        estado: quotaExtra.estado,
        observacoes: quotaExtra.observacoes,
        createdAt: quotaExtra.createdAt,
        updatedAt: quotaExtra.updatedAt,
      })
      .from(quotaExtra)
      .where(eq(quotaExtra.condominioId, ctx.user.id));

    return result;
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const result = await db
        .select()
        .from(quotaExtra)
        .where(eq(quotaExtra.id, input))
        .limit(1);

      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(
      z.object({
        condominioId: z.number(),
        descricao: z.string(),
        motivo: z.string().optional(),
        valorTotal: z.string().or(z.number()),
        valorPorFracao: z.string().or(z.number()).optional(),
        numeroPrestacoes: z.number().optional(),
        valorPrestacao: z.string().or(z.number()).optional(),
        dataInicio: z.string().optional(),
        dataFim: z.string().optional(),
        dataAprovacao: z.string().optional(),
        assembleiaId: z.number().optional(),
        estado: z.enum(["ativa", "concluida", "suspensa", "anulada"]).default("ativa"),
        observacoes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const result = await db.insert(quotaExtra).values({
        condominioId: input.condominioId,
        descricao: input.descricao,
        motivo: input.motivo,
        valorTotal: String(input.valorTotal),
        valorPorFracao: input.valorPorFracao ? String(input.valorPorFracao) : null,
        numeroPrestacoes: input.numeroPrestacoes,
        valorPrestacao: input.valorPrestacao ? String(input.valorPrestacao) : null,
        dataInicio: input.dataInicio ? new Date(input.dataInicio) : null,
        dataFim: input.dataFim ? new Date(input.dataFim) : null,
        dataAprovacao: input.dataAprovacao ? new Date(input.dataAprovacao) : null,
        assembleiaId: input.assembleiaId,
        estado: input.estado,
        observacoes: input.observacoes,
      });

      return result;
    }),

  atualizar: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        condominioId: z.number(),
        descricao: z.string(),
        motivo: z.string().optional(),
        valorTotal: z.string().or(z.number()),
        valorPorFracao: z.string().or(z.number()).optional(),
        numeroPrestacoes: z.number().optional(),
        valorPrestacao: z.string().or(z.number()).optional(),
        dataInicio: z.string().optional(),
        dataFim: z.string().optional(),
        dataAprovacao: z.string().optional(),
        assembleiaId: z.number().optional(),
        estado: z.enum(["ativa", "concluida", "suspensa", "anulada"]),
        observacoes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const result = await db
        .update(quotaExtra)
        .set({
          descricao: input.descricao,
          motivo: input.motivo,
          valorTotal: String(input.valorTotal),
          valorPorFracao: input.valorPorFracao ? String(input.valorPorFracao) : null,
          numeroPrestacoes: input.numeroPrestacoes,
          valorPrestacao: input.valorPrestacao ? String(input.valorPrestacao) : null,
          dataInicio: input.dataInicio ? new Date(input.dataInicio) : null,
          dataFim: input.dataFim ? new Date(input.dataFim) : null,
          dataAprovacao: input.dataAprovacao ? new Date(input.dataAprovacao) : null,
          assembleiaId: input.assembleiaId,
          estado: input.estado,
          observacoes: input.observacoes,
        })
        .where(eq(quotaExtra.id, input.id));

      return result;
    }),
});
