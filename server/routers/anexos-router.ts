import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { anexosPdf } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { storagePut } from "../storage";

function randomSuffix(): string {
  return Math.random().toString(36).substring(2, 10);
}

export const anexosRouter = router({
  /**
   * Upload de PDF - recebe base64 do ficheiro
   */
  upload: protectedProcedure
    .input(z.object({
      modulo: z.string(),
      registoId: z.number(),
      condominioId: z.number().optional(),
      nomeFicheiro: z.string(),
      base64Data: z.string(),
      mimeType: z.string().default("application/pdf"),
      tamanho: z.number().default(0),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      
      // Decode base64 to buffer
      const buffer = Buffer.from(input.base64Data, "base64");
      
      // Upload to S3
      const suffix = randomSuffix();
      const safeFileName = input.nomeFicheiro.replace(/[^a-zA-Z0-9._-]/g, "_");
      const fileKey = `anexos/${input.modulo}/${input.registoId}/${safeFileName}-${suffix}.pdf`;
      
      const { url } = await storagePut(fileKey, buffer, input.mimeType);
      
      // Insert record in DB
      const [result] = await db!.insert(anexosPdf).values({
        modulo: input.modulo,
        registoId: input.registoId,
        condominioId: input.condominioId ?? null,
        nomeFicheiro: input.nomeFicheiro,
        fileKey,
        url,
        mimeType: input.mimeType,
        tamanho: input.tamanho || buffer.length,
      });
      
      return {
        id: (result as any).insertId,
        nomeFicheiro: input.nomeFicheiro,
        url,
        fileKey,
      };
    }),

  /**
   * Listar anexos de um registo
   */
  listar: protectedProcedure
    .input(z.object({
      modulo: z.string(),
      registoId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      const rows = await db!
        .select()
        .from(anexosPdf)
        .where(
          and(
            eq(anexosPdf.modulo, input.modulo),
            eq(anexosPdf.registoId, input.registoId)
          )
        )
        .orderBy(anexosPdf.createdAt);
      return rows;
    }),

  /**
   * Remover anexo (apenas referência, ficheiro fica no S3)
   */
  remover: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      await db!.delete(anexosPdf).where(eq(anexosPdf.id, input.id));
      return { success: true };
    }),
});
