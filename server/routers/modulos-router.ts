import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { syncCondominioFromImproxy } from "../db-sync";
import { assembleias, atas, judicial, sinistros, inspecoes, obras, faturacao, extintores, improxyCondominios, condominios } from "../../drizzle/schema";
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
    const result = await db
      .select({
        id: judicial.id,
        condominioId: judicial.condominioId,
        tipoProcesso: judicial.tipoProcesso,
        entidade: judicial.entidade,
        descricao: judicial.descricao,
        dataAbertura: judicial.dataAbertura,
        estado: judicial.estado,
        valor: judicial.valor,
        observacoes: judicial.observacoes,
        condominioNome: condominios.nome,
        condominioCode: improxyCondominios.code,
      })
      .from(judicial)
      .leftJoin(condominios, eq(judicial.condominioId, condominios.id))
      .leftJoin(improxyCondominios, eq(condominios.id, improxyCondominios.localCondominioId));
    return result;
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db
        .select({
          id: judicial.id,
          condominioId: judicial.condominioId,
          tipoProcesso: judicial.tipoProcesso,
          entidade: judicial.entidade,
          descricao: judicial.descricao,
          dataAbertura: judicial.dataAbertura,
          estado: judicial.estado,
          valor: judicial.valor,
          observacoes: judicial.observacoes,
          condominioNome: condominios.nome,
        })
        .from(judicial)
        .leftJoin(condominios, eq(judicial.condominioId, condominios.id))
        .where(eq(judicial.id, input))
        .limit(1);
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      tipoProcesso: z.string().optional(),
      entidade: z.string().optional(),
      descricao: z.string().optional(),
      dataAbertura: z.date().optional(),
      estado: z.enum(["aberto", "em_curso", "resolvido", "fechado"]).optional(),
      valor: z.string().optional(),
      observacoes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.insert(judicial).values({
        condominioId: input.condominioId,
        tipoProcesso: input.tipoProcesso,
        entidade: input.entidade,
        descricao: input.descricao,
        dataAbertura: input.dataAbertura,
        estado: input.estado || "aberto",
        valor: input.valor ? parseFloat(input.valor) : null,
        observacoes: input.observacoes,
      } as any);
      return result;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      condominioId: z.number().optional(),
      tipoProcesso: z.string().optional(),
      entidade: z.string().optional(),
      descricao: z.string().optional(),
      dataAbertura: z.date().optional(),
      estado: z.enum(["aberto", "em_curso", "resolvido", "fechado"]).optional(),
      valor: z.string().optional(),
      observacoes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const { id, ...updateData } = input;
      const result = await db
        .update(judicial)
        .set({
          ...updateData,
          valor: updateData.valor ? parseFloat(updateData.valor) : undefined,
        } as any)
        .where(eq(judicial.id, id));
      return result;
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

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      tipoInspecao: z.enum(["gas", "elevadores", "scie_incendio", "eletricidade", "carregamento_ve", "avac_ventilacao", "outros"]),
      entidadeEmpresa: z.string().optional(),
      tecnico: z.string().optional(),
      dataUltimaInspecao: z.date().optional(),
      dataProximaInspecao: z.date().optional(),
      estado: z.enum(["pendente", "concluida", "com_problemas"]).optional(),
      resultado: z.string().optional(),
      observacoes: z.string().optional(),
      referenciaRelatorio: z.string().optional(),
      numeroCertificado: z.string().optional(),
      obrigatoria: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      // Validar que condominioId existe na tabela condominios
      const condominio = await db
        .select()
        .from(condominios)
        .where(eq(condominios.id, input.condominioId))
        .limit(1);
      
      if (!condominio.length) {
        throw new Error(`Condomínio com ID ${input.condominioId} não encontrado. Por favor, selecione um condomínio válido.`);
      }
      
      const localCondominioId = input.condominioId;
      
      const diasAteProxima = input.dataProximaInspecao 
        ? Math.ceil((input.dataProximaInspecao.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) 
        : null;
      
      const result = await db.insert(inspecoes).values({
        condominioId: localCondominioId,
        tipoInspecao: input.tipoInspecao,
        entidadeEmpresa: input.entidadeEmpresa || null,
        tecnico: input.tecnico || null,
        dataUltimaInspecao: input.dataUltimaInspecao || null,
        dataProximaInspecao: input.dataProximaInspecao || null,
        diasAteProximaInspecao: diasAteProxima,
        resultado: input.resultado || null,
        observacoes: input.observacoes || null,
        estado: input.estado || 'pendente',
        referenciaRelatorio: input.referenciaRelatorio || null,
        numeroCertificado: input.numeroCertificado || null,
        obrigatoria: input.obrigatoria || false,
      });
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      condominioId: z.number().optional(),
      tipoInspecao: z.enum(["gas", "elevadores", "scie_incendio", "eletricidade", "carregamento_ve", "avac_ventilacao", "outros"]).optional(),
      entidadeEmpresa: z.string().optional(),
      tecnico: z.string().optional(),
      dataUltimaInspecao: z.date().optional(),
      dataProximaInspecao: z.date().optional(),
      estado: z.enum(["pendente", "concluida", "com_problemas"]).optional(),
      resultado: z.string().optional(),
      observacoes: z.string().optional(),
      referenciaRelatorio: z.string().optional(),
      numeroCertificado: z.string().optional(),
      obrigatoria: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const { id, ...updateData } = input;
      const updateValues: any = { ...updateData };
      
      if (updateData.dataProximaInspecao) {
        updateValues.diasAteProximaInspecao = Math.ceil((updateData.dataProximaInspecao.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      }
      
      const result = await db.update(inspecoes).set(updateValues).where(eq(inspecoes.id, id));
      return result;
    }),

  deletar: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      return await db.delete(inspecoes).where(eq(inspecoes.id, input));
    }),
});

// ============ OBRAS ============
export const obrasRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(obras);
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(obras).where(eq(obras.id, input)).limit(1);
      return result[0] || null;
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

// ============ EXTINTORES / EQUIPAMENTOS ============
export const extintoresRouter = router({
  listar: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");
    return await db.select().from(extintores).where(isNull(extintores.deletedAt));
  }),

  obterPorId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      const result = await db.select().from(extintores).where(eq(extintores.id, input)).limit(1);
      return result[0] || null;
    }),

  criar: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      validaAte: z.date(),
      tipo: z.string().optional(),
      empresa: z.string().optional(),
      contactos: z.string().optional(),
      observacoes: z.string().optional(),
      tecnico: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const diasAteProximaInspecao = Math.ceil((input.validaAte.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      
      const result = await db.insert(extintores).values({
        ...input,
        diasAteProximaInspecao,
      });
      return result;
    }),

  atualizar: protectedProcedure
    .input(z.object({
      id: z.number(),
      condominioId: z.number().optional(),
      validaAte: z.date().optional(),
      tipo: z.string().optional(),
      empresa: z.string().optional(),
      contactos: z.string().optional(),
      observacoes: z.string().optional(),
      tecnico: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      
      const { id, ...updateData } = input;
      const updateValues: any = { ...updateData };
      
      if (updateData.validaAte) {
        updateValues.diasAteProximaInspecao = Math.ceil((updateData.validaAte.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      }
      
      const result = await db.update(extintores).set(updateValues).where(eq(extintores.id, id));
      return result;
    }),

  deletar: protectedProcedure
    .input(z.number())
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Erro ao conectar à base de dados");
      return await db.update(extintores).set({ deletedAt: new Date() }).where(eq(extintores.id, input));
    }),
});
