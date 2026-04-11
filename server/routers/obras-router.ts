import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { obras, improxyCondominios } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const obrasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    
    const result = await db
      .select({
        id: obras.id,
        condominioId: obras.condominioId,
        condominioNome: improxyCondominios.name,
        condominioCode: improxyCondominios.code,
        descricaoObra: obras.descricaoObra,
        localOcorrencia: obras.localOcorrencia,
        estado: obras.estado,
        observacoes: obras.observacoes,
        empresas: obras.empresas,
        valorOrcamento: obras.valorOrcamento,
        numeroOrcamento: obras.numeroOrcamento,
        dataPedidoOrcamentos: obras.dataPedidoOrcamentos,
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
        obs: obras.obs,
        createdAt: obras.createdAt,
        updatedAt: obras.updatedAt,
      })
      .from(obras)
      .leftJoin(improxyCondominios, eq(obras.condominioId, improxyCondominios.localCondominioId))
      .orderBy(improxyCondominios.code);
    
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
          descricaoObra: obras.descricaoObra,
          localOcorrencia: obras.localOcorrencia,
          estado: obras.estado,
          observacoes: obras.observacoes,
          empresas: obras.empresas,
          valorOrcamento: obras.valorOrcamento,
          numeroOrcamento: obras.numeroOrcamento,
          dataPedidoOrcamentos: obras.dataPedidoOrcamentos,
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
          obs: obras.obs,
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
      descricaoObra: z.string(),
      localOcorrencia: z.string().optional(),
      estado: z.enum(["proposta", "aprovada", "em_execucao", "concluida", "cancelada"]).optional(),
      valorOrcamento: z.string().optional(),
      empresas: z.string().optional(),
      observacoes: z.string().optional(),
      dataPedidoOrcamentos: z.string().optional(),
      numeroOrcamento: z.string().optional(),
      dataOrcamentos: z.string().optional(),
      enviadoCondominosData: z.string().optional(),
      assembleiaSN: z.boolean().optional(),
      dataComunicacao: z.string().optional(),
      temEngenheiroCivil: z.boolean().optional(),
      dataAprovacaoOrcamento: z.string().optional(),
      dataInicioObra: z.string().optional(),
      horario: z.string().optional(),
      tipoComunicacao: z.string().optional(),
      dataTermino: z.string().optional(),
      dataPagamento: z.string().optional(),
      obs: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const parseTs = (s?: string) => s ? new Date(s) : undefined;
      
      const result = await db.insert(obras).values({
        condominioId: input.condominioId,
        descricaoObra: input.descricaoObra,
        localOcorrencia: input.localOcorrencia,
        estado: input.estado || "proposta",
        valorOrcamento: input.valorOrcamento || undefined,
        empresas: input.empresas,
        observacoes: input.observacoes,
        dataPedidoOrcamentos: parseTs(input.dataPedidoOrcamentos),
        numeroOrcamento: input.numeroOrcamento,
        dataOrcamentos: parseTs(input.dataOrcamentos),
        enviadoCondominosData: parseTs(input.enviadoCondominosData),
        assembleiaSN: input.assembleiaSN || false,
        dataComunicacao: parseTs(input.dataComunicacao),
        temEngenheiroCivil: input.temEngenheiroCivil || false,
        dataAprovacaoOrcamento: parseTs(input.dataAprovacaoOrcamento),
        dataInicioObra: parseTs(input.dataInicioObra),
        horario: input.horario,
        tipoComunicacao: input.tipoComunicacao,
        dataTermino: parseTs(input.dataTermino),
        dataPagamento: parseTs(input.dataPagamento),
        obs: input.obs,
      });
      
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      condominioId: z.number().optional(),
      descricaoObra: z.string().optional(),
      localOcorrencia: z.string().optional(),
      estado: z.enum(["proposta", "aprovada", "em_execucao", "concluida", "cancelada"]).optional(),
      valorOrcamento: z.string().optional(),
      empresas: z.string().optional(),
      observacoes: z.string().optional(),
      dataPedidoOrcamentos: z.string().optional(),
      numeroOrcamento: z.string().optional(),
      dataOrcamentos: z.string().optional(),
      enviadoCondominosData: z.string().optional(),
      assembleiaSN: z.boolean().optional(),
      dataComunicacao: z.string().optional(),
      temEngenheiroCivil: z.boolean().optional(),
      dataAprovacaoOrcamento: z.string().optional(),
      dataInicioObra: z.string().optional(),
      horario: z.string().optional(),
      tipoComunicacao: z.string().optional(),
      dataTermino: z.string().optional(),
      dataPagamento: z.string().optional(),
      obs: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const { id, ...updateData } = input;
      const parseTs = (s?: string) => s ? new Date(s) : undefined;
      const updateValues: any = {};
      
      if (updateData.condominioId !== undefined) updateValues.condominioId = updateData.condominioId;
      if (updateData.descricaoObra !== undefined) updateValues.descricaoObra = updateData.descricaoObra;
      if (updateData.localOcorrencia !== undefined) updateValues.localOcorrencia = updateData.localOcorrencia;
      if (updateData.estado !== undefined) updateValues.estado = updateData.estado;
      if (updateData.valorOrcamento !== undefined) updateValues.valorOrcamento = updateData.valorOrcamento;
      if (updateData.empresas !== undefined) updateValues.empresas = updateData.empresas;
      if (updateData.observacoes !== undefined) updateValues.observacoes = updateData.observacoes;
      if (updateData.dataPedidoOrcamentos !== undefined) updateValues.dataPedidoOrcamentos = parseTs(updateData.dataPedidoOrcamentos);
      if (updateData.numeroOrcamento !== undefined) updateValues.numeroOrcamento = updateData.numeroOrcamento;
      if (updateData.dataOrcamentos !== undefined) updateValues.dataOrcamentos = parseTs(updateData.dataOrcamentos);
      if (updateData.enviadoCondominosData !== undefined) updateValues.enviadoCondominosData = parseTs(updateData.enviadoCondominosData);
      if (updateData.assembleiaSN !== undefined) updateValues.assembleiaSN = updateData.assembleiaSN;
      if (updateData.dataComunicacao !== undefined) updateValues.dataComunicacao = parseTs(updateData.dataComunicacao);
      if (updateData.temEngenheiroCivil !== undefined) updateValues.temEngenheiroCivil = updateData.temEngenheiroCivil;
      if (updateData.dataAprovacaoOrcamento !== undefined) updateValues.dataAprovacaoOrcamento = parseTs(updateData.dataAprovacaoOrcamento);
      if (updateData.dataInicioObra !== undefined) updateValues.dataInicioObra = parseTs(updateData.dataInicioObra);
      if (updateData.horario !== undefined) updateValues.horario = updateData.horario;
      if (updateData.tipoComunicacao !== undefined) updateValues.tipoComunicacao = updateData.tipoComunicacao;
      if (updateData.dataTermino !== undefined) updateValues.dataTermino = parseTs(updateData.dataTermino);
      if (updateData.dataPagamento !== undefined) updateValues.dataPagamento = parseTs(updateData.dataPagamento);
      if (updateData.obs !== undefined) updateValues.obs = updateData.obs;
      
      const result = await db.update(obras).set(updateValues).where(eq(obras.id, id));
      return result;
    }),
});
