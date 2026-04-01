import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { assembleias, atas, judicial, sinistros, inspecoes, obras, faturacao } from "../../drizzle/schema";
import { eq, isNull } from "drizzle-orm";

// ============ ASSEMBLEIAS ============
export const assembleiasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(assembleias);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(assembleias).where(eq(assembleias.id, input)).limit(1);
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      tipoReuniao: z.string().optional(),
      dataAssembleia: z.date(),
      hora: z.string().optional(),
      local: z.string().optional(),
      ordemTrabalhos: z.string().optional(),
      observacoes: z.string().optional(),
      estado: z.enum(['agendada', 'realizada', 'cancelada']).optional(),
      dataEntregaAta: z.date().optional(),
      envioConvocatoria: z.string().optional(),
      envioCartas: z.string().optional(),
      linksAcesso: z.string().optional(),
      atasEnviadasEmail: z.boolean().optional(),
      atasEnviadasCarta: z.boolean().optional(),
      notas: z.string().optional(),
      presidiu: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const hoje = new Date();
      const diasAteAssembleia = input.dataAssembleia ? Math.ceil((input.dataAssembleia.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24)) : null;
      const diasAteEntregaAta = input.dataEntregaAta ? Math.ceil((input.dataEntregaAta.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24)) : null;
      const result = await db.insert(assembleias).values({
        condominioId: input.condominioId,
        tipoReuniao: input.tipoReuniao,
        dataAssembleia: input.dataAssembleia,
        hora: input.hora,
        local: input.local,
        ordemTrabalhos: input.ordemTrabalhos,
        observacoes: input.observacoes,
        estado: input.estado || 'agendada',
        diasAteAssembleia,
        dataEntregaAta: input.dataEntregaAta,
        diasAteEntregaAta,
        envioConvocatoria: input.envioConvocatoria,
        envioCartas: input.envioCartas,
        linksAcesso: input.linksAcesso,
        atasEnviadasEmail: input.atasEnviadasEmail || false,
        atasEnviadasCarta: input.atasEnviadasCarta || false,
        notas: input.notas,
        presidiu: input.presidiu,
      });
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      tipoReuniao: z.string().optional(),
      dataAssembleia: z.date().optional(),
      hora: z.string().optional(),
      local: z.string().optional(),
      ordemTrabalhos: z.string().optional(),
      observacoes: z.string().optional(),
      estado: z.enum(['agendada', 'realizada', 'cancelada']).optional(),
      dataEntregaAta: z.date().optional(),
      envioConvocatoria: z.string().optional(),
      envioCartas: z.string().optional(),
      linksAcesso: z.string().optional(),
      atasEnviadasEmail: z.boolean().optional(),
      atasEnviadasCarta: z.boolean().optional(),
      notas: z.string().optional(),
      presidiu: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const { id, dataAssembleia, dataEntregaAta, ...dados } = input;
      const hoje = new Date();
      const updateData: any = dados;
      if (dataAssembleia) {
        const diasAteAssembleia = Math.ceil((dataAssembleia.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
        updateData.dataAssembleia = dataAssembleia;
        updateData.diasAteAssembleia = diasAteAssembleia;
      }
      if (dataEntregaAta) {
        const diasAteEntregaAta = Math.ceil((dataEntregaAta.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
        updateData.dataEntregaAta = dataEntregaAta;
        updateData.diasAteEntregaAta = diasAteEntregaAta;
      }
      await db.update(assembleias).set(updateData).where(eq(assembleias.id, id));
      return { success: true };
    })
});

// ============ ATAS ============
export const atasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(atas);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(atas).where(eq(atas.id, input)).limit(1);
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      assembleiaId: z.number().optional(),
      dataAta: z.date().optional(),
      observacoes: z.string().optional(),
      estadoAta: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.insert(atas).values({
        condominioId: input.condominioId,
        assembleiaId: input.assembleiaId,
        dataAta: input.dataAta,
        observacoes: input.observacoes,
        estadoAta: (input.estadoAta as any) || 'rascunho',
      });
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      dataAta: z.date().optional(),
      observacoes: z.string().optional(),
      estadoAta: z.enum(['rascunho', 'enviada', 'assinada', 'concluida']).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const { id, ...dados } = input;
      await db.update(atas).set(dados).where(eq(atas.id, id));
      return { success: true };
    }),
});

// ============ JUDICIAL ============
export const judicialRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(judicial);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(judicial).where(eq(judicial.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ SINISTROS ============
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
});

// ============ INSPEÇÕES ============
export const inspecoesRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(inspecoes);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(inspecoes).where(eq(inspecoes.id, input)).limit(1);
      return result[0] || null;
    }),
});

// ============ OBRAS ============
export const obrasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(obras).where(isNull(obras.deletedAt));
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(obras).where(eq(obras.id, input)).limit(1);
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      localOcorrencia: z.string().optional(),
      descricaoObra: z.string().min(1, "Descrição é obrigatória"),
      dataPedidoOrcamentos: z.date().optional(),
      empresas: z.string().optional(),
      valorOrcamento: z.number().optional(),
      numeroOrcamento: z.string().optional(),
      estado: z.enum(['proposta', 'aprovada', 'em_execucao', 'concluida', 'cancelada']).optional(),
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
      observacoes: z.string().optional(),
      obs: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const result = await db.insert(obras).values({
        condominioId: input.condominioId,
        localOcorrencia: input.localOcorrencia,
        descricaoObra: input.descricaoObra,
        dataPedidoOrcamentos: input.dataPedidoOrcamentos,
        empresas: input.empresas,
        valorOrcamento: input.valorOrcamento ? String(input.valorOrcamento) : undefined,
        numeroOrcamento: input.numeroOrcamento,
        estado: input.estado || 'proposta',
        dataOrcamentos: input.dataOrcamentos,
        enviadoCondominosData: input.enviadoCondominosData,
        assembleiaSN: input.assembleiaSN || false,
        dataComunicacao: input.dataComunicacao,
        temEngenheiroCivil: input.temEngenheiroCivil || false,
        dataAprovacaoOrcamento: input.dataAprovacaoOrcamento,
        dataInicioObra: input.dataInicioObra,
        horario: input.horario,
        tipoComunicacao: input.tipoComunicacao,
        dataTermino: input.dataTermino,
        dataPagamento: input.dataPagamento,
        observacoes: input.observacoes,
        obs: input.obs,
      });
      
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      localOcorrencia: z.string().optional(),
      descricaoObra: z.string().optional(),
      dataPedidoOrcamentos: z.date().optional(),
      empresas: z.string().optional(),
      valorOrcamento: z.number().optional(),
      numeroOrcamento: z.string().optional(),
      estado: z.enum(['proposta', 'aprovada', 'em_execucao', 'concluida', 'cancelada']).optional(),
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
      observacoes: z.string().optional(),
      obs: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const { id, ...updateData } = input;
      const updateValues: any = { ...updateData };
      if (updateData.valorOrcamento) {
        updateValues.valorOrcamento = String(updateData.valorOrcamento);
      }
      const result = await db.update(obras).set(updateValues).where(eq(obras.id, id));
      return result;
    }),

  deletar: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const result = await db.update(obras).set({ deletedAt: new Date() }).where(eq(obras.id, input));
      return result;
    }),
});

// ============ FATURAÇÃO ============
export const faturacaoRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(faturacao);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(faturacao).where(eq(faturacao.id, input)).limit(1);
      return result[0] || null;
    }),
});
