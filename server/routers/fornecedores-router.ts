import { protectedProcedure, router } from "../_core/trpc";
import { fornecedores } from "../../drizzle/schema";
import { getDb } from "../db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { randomUUID } from "crypto";

const CATEGORIAS = [
  "Caleiras/Algerozes",
  "Controlo de Pragas",
  "Parceiros",
  "Caixilharia PVC/Alumínio",
  "Solicitadora",
  "Advogada",
  "Intercomunicadores",
  "Jardineiro",
  "Carregadores VE Condomínio",
  "Carpintaria",
  "Certificado Energético",
  "Coluna de Água",
  "Coluna de Eletricidade",
  "Construção Civil",
  "Limpeza",
  "Chaminés",
  "Telhados",
  "Portões Garagem",
  "Seguros",
  "Termoacumuladores",
];

export const fornecedoresRouter = router({
  listAll: protectedProcedure
    .input(z.object({ categoria: z.string().optional(), condominioId: z.number().optional() }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      const conditions = [];
      if (input?.categoria) {
        conditions.push(eq(fornecedores.categoria, input.categoria));
      }
      if (input?.condominioId) {
        conditions.push(eq(fornecedores.condominioId, input.condominioId));
      }
      if (conditions.length > 0) {
        return await db
          .select()
          .from(fornecedores)
          .where(and(...conditions))
          .orderBy(fornecedores.categoria);
      } else {
        return await db
          .select()
          .from(fornecedores)
          .orderBy(fornecedores.categoria);
      }
    }),

  list: protectedProcedure
    .input(z.object({ condominioId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      return await db
        .select()
        .from(fornecedores)
        .where(eq(fornecedores.condominioId, input.condominioId))
        .orderBy(fornecedores.categoria);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db
        .select()
        .from(fornecedores)
        .where(eq(fornecedores.id, input.id));
      return result[0] || null;
    }),

  create: protectedProcedure
    .input(
      z.object({
        condominioId: z.number(),
        categoria: z.enum(CATEGORIAS as [string, ...string[]]),
        nome: z.string().min(1),
        telefone: z.string().optional(),
        email: z.string().optional(),
        observacoes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');
      const id = randomUUID();
      await db.insert(fornecedores).values({
        id,
        condominioId: input.condominioId,
        categoria: input.categoria,
        nome: input.nome,
        telefone: input.telefone || null,
        email: input.email || null,
        observacoes: input.observacoes || null,
      });
      return { id };
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        condominioId: z.number(),
        categoria: z.enum(CATEGORIAS as [string, ...string[]]),
        nome: z.string().min(1),
        telefone: z.string().optional(),
        email: z.string().optional(),
        observacoes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');
      await db
        .update(fornecedores)
        .set({
          categoria: input.categoria,
          nome: input.nome,
          telefone: input.telefone || null,
          email: input.email || null,
          observacoes: input.observacoes || null,
        })
        .where(eq(fornecedores.id, input.id));
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');
      await db.delete(fornecedores).where(eq(fornecedores.id, input.id));
      return { success: true };
    }),
});
