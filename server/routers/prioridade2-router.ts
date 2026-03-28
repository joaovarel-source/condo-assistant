import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { contratosAvenças, sinistrosReembolsos, chaves } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

// ============ CONTRATOS ============
export const contratosRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(contratosAvenças);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(contratosAvenças).where(eq(contratosAvenças.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ SINISTROS REEMBOLSOS ============
export const sinistrosReembolsosRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(sinistrosReembolsos);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(sinistrosReembolsos).where(eq(sinistrosReembolsos.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ CHAVES ============
export const chavesRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(chaves);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(chaves).where(eq(chaves.id, input)).limit(1);
      return result[0] || null;
    }),
});
