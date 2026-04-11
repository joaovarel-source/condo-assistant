import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { faturacao, improxyCondominios } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const faturacaoRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    
    // Get faturacao and join with condominios, ordered by condominio code
    const result = await db
      .select({
        id: faturacao.id,
        condominioId: faturacao.condominioId,
        condominioNome: improxyCondominios.name,
        condominioCode: improxyCondominios.code,
        banco: faturacao.banco,
        codigoEmpresa: faturacao.codigoEmpresa,
        codigoUtilizador: faturacao.codigoUtilizador,
        password: faturacao.password,
        token: faturacao.token,
        fornecedores: faturacao.fornecedores,
        contactosAdministracao: faturacao.contactosAdministracao,
        saldoData: faturacao.saldoData,
        observacoes: faturacao.observacoes,
        fornecedor: faturacao.fornecedor,
        descricao: faturacao.descricao,
        dataDocumento: faturacao.dataDocumento,
        valor: faturacao.valor,
        estadoPagamento: faturacao.estadoPagamento,
        referencia: faturacao.referencia,
        estadoAnalise: faturacao.estadoAnalise,
        createdAt: faturacao.createdAt,
        updatedAt: faturacao.updatedAt,
      })
      .from(faturacao)
      .leftJoin(improxyCondominios, eq(faturacao.condominioId, improxyCondominios.localCondominioId))
      .orderBy(improxyCondominios.code ? improxyCondominios.code : faturacao.condominioId);
    
    return result;
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const result = await db
        .select({
          id: faturacao.id,
          condominioId: faturacao.condominioId,
          condominioNome: improxyCondominios.name,
          banco: faturacao.banco,
          codigoEmpresa: faturacao.codigoEmpresa,
          codigoUtilizador: faturacao.codigoUtilizador,
          password: faturacao.password,
          token: faturacao.token,
          fornecedores: faturacao.fornecedores,
          contactosAdministracao: faturacao.contactosAdministracao,
          saldoData: faturacao.saldoData,
          observacoes: faturacao.observacoes,
          fornecedor: faturacao.fornecedor,
          descricao: faturacao.descricao,
          dataDocumento: faturacao.dataDocumento,
          valor: faturacao.valor,
          estadoPagamento: faturacao.estadoPagamento,
          referencia: faturacao.referencia,
          estadoAnalise: faturacao.estadoAnalise,
          createdAt: faturacao.createdAt,
          updatedAt: faturacao.updatedAt,
        })
        .from(faturacao)
        .leftJoin(improxyCondominios, eq(faturacao.condominioId, improxyCondominios.localCondominioId))
        .where(eq(faturacao.id, input))
        .limit(1);
      
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      banco: z.string().optional(),
      codigoEmpresa: z.string().optional(),
      codigoUtilizador: z.string().optional(),
      password: z.string().optional(),
      token: z.string().optional(),
      fornecedores: z.string().optional(),
      contactosAdministracao: z.string().optional(),
      saldoData: z.string().optional(),
      observacoes: z.string().optional(),
      fornecedor: z.string().optional(),
      descricao: z.string().optional(),
      dataDocumento: z.date().optional(),
      valor: z.string().optional(),
      estadoPagamento: z.enum(["pendente", "pago", "cancelado"]).optional(),
      referencia: z.string().optional(),
      estadoAnalise: z.enum(["pendente_externa", "analisado_externamente", "executado"]).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const result = await db.insert(faturacao).values([{
        condominioId: input.condominioId,
        banco: input.banco || '',
        codigoEmpresa: input.codigoEmpresa || '',
        codigoUtilizador: input.codigoUtilizador || '',
        password: input.password || '',
        token: input.token || '',
        fornecedores: input.fornecedores || '',
        contactosAdministracao: input.contactosAdministracao || '',
        saldoData: input.saldoData || '',
        observacoes: input.observacoes || '',
        fornecedor: input.fornecedor || '',
        descricao: input.descricao || '',
        dataDocumento: input.dataDocumento,
        valor: input.valor || '0',
        estadoPagamento: input.estadoPagamento || 'pendente',
        referencia: input.referencia || '',
        estadoAnalise: input.estadoAnalise || 'pendente_externa',
      }]);
      
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      condominioId: z.number().optional(),
      banco: z.string().optional(),
      codigoEmpresa: z.string().optional(),
      codigoUtilizador: z.string().optional(),
      password: z.string().optional(),
      token: z.string().optional(),
      fornecedores: z.string().optional(),
      contactosAdministracao: z.string().optional(),
      saldoData: z.string().optional(),
      observacoes: z.string().optional(),
      fornecedor: z.string().optional(),
      descricao: z.string().optional(),
      dataDocumento: z.date().optional(),
      valor: z.string().optional(),
      estadoPagamento: z.enum(["pendente", "pago", "cancelado"]).optional(),
      referencia: z.string().optional(),
      estadoAnalise: z.enum(["pendente_externa", "analisado_externamente", "executado"]).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const { id, ...dados } = input;
      await db.update(faturacao).set(dados).where(eq(faturacao.id, id));
      
      return { success: true };
    }),
});
