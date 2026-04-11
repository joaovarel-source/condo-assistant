import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { contratos, sinistrosReembolsos, chaves, condominios } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

// ============ CONTRATOS ============
export const contratosRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select({
      id: contratos.id,
      condominioId: contratos.condominioId,
      condominioNome: condominios.nome,
      temContrato: contratos.temContrato,
      tipoServico: contratos.tipoServico,
      tempoRescisao: contratos.tempoRescisao,
      ficheiroUrl: contratos.ficheiroUrl,
      nomeFicheiro: contratos.nomeFicheiro,
      createdAt: contratos.createdAt,
      updatedAt: contratos.updatedAt,
    }).from(contratos).leftJoin(condominios, eq(contratos.condominioId, condominios.id)).where(eq(condominios.userId, ctx.user.id));
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(contratos).where(eq(contratos.id, input)).limit(1);
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      temContrato: z.boolean(),
      tipoServico: z.enum(["simples", "premium"]),
      tempoRescisao: z.enum(["60_dias", "90_dias"]),
      ficheiroUrl: z.string().optional(),
      nomeFicheiro: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.insert(contratos).values(input);
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      temContrato: z.boolean().optional(),
      tipoServico: z.enum(["simples", "premium"]).optional(),
      tempoRescisao: z.enum(["60_dias", "90_dias"]).optional(),
      ficheiroUrl: z.string().optional(),
      nomeFicheiro: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const { id, ...data } = input;
      return await db.update(contratos).set(data).where(eq(contratos.id, id));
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
