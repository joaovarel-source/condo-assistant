import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { condominios } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const condominiosRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    
    return await db
      .select()
      .from(condominios)
      .where(eq(condominios.userId, ctx.user.id));
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const result = await db
        .select()
        .from(condominios)
        .where(eq(condominios.id, input))
        .limit(1);
      
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      nome: z.string().min(1),
      endereco: z.string().optional(),
      cidade: z.string().optional(),
      codigoPostal: z.string().optional(),
      contactoPrincipal: z.string().optional(),
      emailCondominio: z.string().optional(),
      telefonePrincipal: z.string().optional(),
      numeroFracoes: z.number().optional(),
      notas: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const result = await db.insert(condominios).values({
        userId: ctx.user.id,
        codigo: `MANUAL-${Date.now()}`,
        nome: input.nome,
        endereco: input.endereco,
        cidade: input.cidade,
        codigoPostal: input.codigoPostal,
        contactoPrincipal: input.contactoPrincipal,
        emailCondominio: input.emailCondominio,
        telefonePrincipal: input.telefonePrincipal,
        numeroFracoes: input.numeroFracoes,
        notas: input.notas,
        ativo: true,
      });
      
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      nome: z.string().optional(),
      endereco: z.string().optional(),
      cidade: z.string().optional(),
      codigoPostal: z.string().optional(),
      contactoPrincipal: z.string().optional(),
      emailCondominio: z.string().optional(),
      telefonePrincipal: z.string().optional(),
      numeroFracoes: z.number().optional(),
      notas: z.string().optional(),
      ativo: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const { id, ...dados } = input;
      
      await db
        .update(condominios)
        .set(dados)
        .where(eq(condominios.id, id));
      
      return { success: true };
    }),
});
