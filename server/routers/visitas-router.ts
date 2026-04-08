import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { visitas } from "../../drizzle/schema";
import { eq, and, gte, lt } from "drizzle-orm";

export const visitasRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        condominioId: z.number(),
        mes: z.number().min(1).max(12),
        ano: z.number().min(2000),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const startDate = new Date(input.ano, input.mes - 1, 1);
      const endDate = new Date(input.ano, input.mes, 0);

      return await db
        .select()
        .from(visitas)
        .where(
          and(
            eq(visitas.condominioId, input.condominioId),
            gte(visitas.dataVisita, startDate),
            lt(visitas.dataVisita, new Date(endDate.getTime() + 86400000))
          )
        )
        .orderBy(visitas.dataVisita);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db
        .select()
        .from(visitas)
        .where(eq(visitas.id, input.id));
      return result[0] || null;
    }),

  create: protectedProcedure
    .input(
      z.object({
        condominioId: z.number(),
        visitante: z.string(),
        motivo: z.string().optional(),
        dataVisita: z.date(),
        horaEntrada: z.string().optional(),
        horaSaida: z.string().optional(),
        responsavel: z.string().optional(),
        observacoes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      const result = await db.insert(visitas).values({
        condominioId: input.condominioId,
        visitante: input.visitante,
        motivo: input.motivo || null,
        dataVisita: input.dataVisita,
        horaEntrada: input.horaEntrada || null,
        horaSaida: input.horaSaida || null,
        responsavel: input.responsavel || null,
        observacoes: input.observacoes || null,
      });
      return { success: true, id: result[0] };
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        visitante: z.string(),
        motivo: z.string().optional(),
        dataVisita: z.date(),
        horaEntrada: z.string().optional(),
        horaSaida: z.string().optional(),
        responsavel: z.string().optional(),
        observacoes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      await db
        .update(visitas)
        .set({
          visitante: input.visitante,
          motivo: input.motivo || null,
          dataVisita: input.dataVisita,
          horaEntrada: input.horaEntrada || null,
          horaSaida: input.horaSaida || null,
          responsavel: input.responsavel || null,
          observacoes: input.observacoes || null,
        })
        .where(eq(visitas.id, input.id));
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      await db.delete(visitas).where(eq(visitas.id, input.id));
      return { success: true };
    }),
});
