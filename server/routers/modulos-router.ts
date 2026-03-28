import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { assembleias, atas, judicial, sinistros, inspecoes, obras, faturacao } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

// ============ ASSEMBLEIAS ============
export const assembleiasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(assembleias);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(assembleias).where(eq(assembleias.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ ATAS ============
export const atasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(atas);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(atas).where(eq(atas.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ JUDICIAL ============
export const judicialRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(judicial);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(judicial).where(eq(judicial.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ SINISTROS ============
export const sinistrosRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(sinistros);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(sinistros).where(eq(sinistros.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ INSPEÇÕES ============
export const inspecoesRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(inspecoes);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(inspecoes).where(eq(inspecoes.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ OBRAS ============
export const obrasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(obras);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(obras).where(eq(obras.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ FATURAÇÃO ============
export const faturacaoRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(faturacao);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(faturacao).where(eq(faturacao.id, input)).limit(1);
      return result[0] || null;
    }),
});
