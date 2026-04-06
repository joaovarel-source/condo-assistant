import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { sinistros } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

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

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      localizacao: z.string().optional(),
      numeroProcessoSeguradora: z.string().optional(),
      dataParticipacao: z.date().optional(),
      numeroProcessoPerito: z.string().optional(),
      agendamentoPeritagem: z.date().optional(),
      elementos: z.string().optional(),
      diaPedido: z.date().optional(),
      diaEnvio: z.date().optional(),
      elementosEnviados: z.string().optional(),
      email: z.string().optional(),
      hora: z.string().optional(),
      observacoes: z.string().optional(),
      tipoSinistro: z.string().optional(),
      descricao: z.string().optional(),
      seguradora: z.string().optional(),
      estado: z.enum(["aberto", "em_analise", "resolvido", "fechado"]).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.insert(sinistros).values({
        ...input,
        dataSinistro: new Date(),
      });
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      condominioId: z.number().optional(),
      localizacao: z.string().optional(),
      numeroProcessoSeguradora: z.string().optional(),
      dataParticipacao: z.date().optional(),
      numeroProcessoPerito: z.string().optional(),
      agendamentoPeritagem: z.date().optional(),
      elementos: z.string().optional(),
      diaPedido: z.date().optional(),
      diaEnvio: z.date().optional(),
      elementosEnviados: z.string().optional(),
      email: z.string().optional(),
      hora: z.string().optional(),
      observacoes: z.string().optional(),
      tipoSinistro: z.string().optional(),
      descricao: z.string().optional(),
      seguradora: z.string().optional(),
      estado: z.enum(["aberto", "em_analise", "resolvido", "fechado"]).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const { id, ...dados } = input;
      await db.update(sinistros).set(dados).where(eq(sinistros.id, id));
      return { success: true };
    }),
});
