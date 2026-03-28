import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { visitas } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const visitasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(visitas);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(visitas).where(eq(visitas.id, input)).limit(1);
      return result[0] || null;
    }),
});
