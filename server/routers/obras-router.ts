import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { obras, improxyCondominios } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const obrasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    
    // Get obras and join with condominios, ordered by condominio code
    const result = await db
      .select({
        id: obras.id,
        condominioId: obras.condominioId,
        condominioNome: improxyCondominios.name,
        condominioCode: improxyCondominios.code,
        descricao: obras.descricao,
        localIntervencao: obras.localIntervencao,
        estado: obras.estado,
        orcamento: obras.orcamento,
        empresa: obras.empresa,
        observacoes: obras.observacoes,
        descricaoObra: obras.descricaoObra,
        localOcorrencia: obras.localOcorrencia,
        dataPedidoOrcamentos: obras.dataPedidoOrcamentos,
        empresas: obras.empresas,
        valorOrcamento: obras.valorOrcamento,
        numeroOrcamento: obras.numeroOrcamento,
        dataOrcamentos: obras.dataOrcamentos,
        enviadoCondominosData: obras.enviadoCondominosData,
        assembleiaSN: obras.assembleiaSN,
        dataComunicacao: obras.dataComunicacao,
        temEngenheiroCivil: obras.temEngenheiroCivil,
        dataAprovacaoOrcamento: obras.dataAprovacaoOrcamento,
        dataInicioObra: obras.dataInicioObra,
        horario: obras.horario,
        tipoComunicacao: obras.tipoComunicacao,
        dataTermino: obras.dataTermino,
        dataPagamento: obras.dataPagamento,
        createdAt: obras.createdAt,
        updatedAt: obras.updatedAt,
      })
      .from(obras)
      .leftJoin(improxyCondominios, eq(obras.condominioId, improxyCondominios.localCondominioId))
      .orderBy(improxyCondominios.code ? improxyCondominios.code : obras.condominioId);
    
    return result;
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const result = await db
        .select({
          id: obras.id,
          condominioId: obras.condominioId,
          condominioNome: improxyCondominios.name,
          descricao: obras.descricao,
          localIntervencao: obras.localIntervencao,
          estado: obras.estado,
          orcamento: obras.orcamento,
          empresa: obras.empresa,
          observacoes: obras.observacoes,
          descricaoObra: obras.descricaoObra,
          localOcorrencia: obras.localOcorrencia,
          dataPedidoOrcamentos: obras.dataPedidoOrcamentos,
          empresas: obras.empresas,
          valorOrcamento: obras.valorOrcamento,
          numeroOrcamento: obras.numeroOrcamento,
          dataOrcamentos: obras.dataOrcamentos,
          enviadoCondominosData: obras.enviadoCondominosData,
          assembleiaSN: obras.assembleiaSN,
          dataComunicacao: obras.dataComunicacao,
          temEngenheiroCivil: obras.temEngenheiroCivil,
          dataAprovacaoOrcamento: obras.dataAprovacaoOrcamento,
          dataInicioObra: obras.dataInicioObra,
          horario: obras.horario,
          tipoComunicacao: obras.tipoComunicacao,
          dataTermino: obras.dataTermino,
          dataPagamento: obras.dataPagamento,
          createdAt: obras.createdAt,
          updatedAt: obras.updatedAt,
        })
        .from(obras)
        .leftJoin(improxyCondominios, eq(obras.condominioId, improxyCondominios.localCondominioId))
        .where(eq(obras.id, input))
        .limit(1);
      
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      descricao: z.string().nullable().optional(),
      localIntervencao: z.string().optional(),
      estado: z.enum(["proposta", "aprovada", "em_execucao", "concluida", "cancelada"]).optional(),
      orcamento: z.string().optional(),
      empresa: z.string().optional(),
      observacoes: z.string().optional(),
      descricaoObra: z.string().optional(),
      localOcorrencia: z.string().optional(),
      dataPedidoOrcamentos: z.date().optional(),
      empresas: z.string().optional(),
      valorOrcamento: z.string().optional(),
      numeroOrcamento: z.string().optional(),
      dataOrcamentos: z.date().optional(),
      enviadoCondominosData: z.date().optional(),
      assembleiaSN: z.boolean().optional(),
      dataComunicacao: z.date().optional(),
      temEngenheiroCivil: z.boolean().optional(),
      dataAprovacaoOrcamento: z.date().optional(),
      dataInicioObra: z.date().optional(),
      horario: z.string().optional(),
      tipoComunicacao: z.string().optional(),
      dataTermino: z.date().optional(),
      dataPagamento: z.date().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const result = await db.insert(obras).values([{
        condominioId: input.condominioId,
        descricao: input.descricao || '',
        localIntervencao: input.localIntervencao,
        estado: input.estado,
        orcamento: input.orcamento,
        empresa: input.empresa,
        observacoes: input.observacoes,
        descricaoObra: input.descricaoObra,
        localOcorrencia: input.localOcorrencia,
        dataPedidoOrcamentos: input.dataPedidoOrcamentos,
        empresas: input.empresas,
        valorOrcamento: input.valorOrcamento,
        numeroOrcamento: input.numeroOrcamento,
        dataOrcamentos: input.dataOrcamentos,
        enviadoCondominosData: input.enviadoCondominosData,
        assembleiaSN: input.assembleiaSN,
        dataComunicacao: input.dataComunicacao,
        temEngenheiroCivil: input.temEngenheiroCivil,
        dataAprovacaoOrcamento: input.dataAprovacaoOrcamento,
        dataInicioObra: input.dataInicioObra,
        horario: input.horario,
        tipoComunicacao: input.tipoComunicacao,
        dataTermino: input.dataTermino,
        dataPagamento: input.dataPagamento,
      }]);
      
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      condominioId: z.number().optional(),
      descricao: z.string().optional(),
      localIntervencao: z.string().optional(),
      estado: z.enum(["proposta", "aprovada", "em_execucao", "concluida", "cancelada"]).optional(),
      orcamento: z.string().optional(),
      empresa: z.string().optional(),
      observacoes: z.string().optional(),
      descricaoObra: z.string().optional(),
      localOcorrencia: z.string().optional(),
      dataPedidoOrcamentos: z.date().optional(),
      empresas: z.string().optional(),
      valorOrcamento: z.string().optional(),
      numeroOrcamento: z.string().optional(),
      dataOrcamentos: z.date().optional(),
      enviadoCondominosData: z.date().optional(),
      assembleiaSN: z.boolean().optional(),
      dataComunicacao: z.date().optional(),
      temEngenheiroCivil: z.boolean().optional(),
      dataAprovacaoOrcamento: z.date().optional(),
      dataInicioObra: z.date().optional(),
      horario: z.string().optional(),
      tipoComunicacao: z.string().optional(),
      dataTermino: z.date().optional(),
      dataPagamento: z.date().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const { id, ...dados } = input;
      await db.update(obras).set(dados).where(eq(obras.id, id));
      
      return { success: true };
    }),
});
