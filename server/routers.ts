import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { improxyRouterV3 } from "./improxy-router-v3";
import { calendarRouter } from "./routers/calendar-router";
import { ocorrencias, condominios, improxyCondominios } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { getDb } from "./db";
import { syncCondominioFromImproxy } from "./db-sync";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
      getCondominiosByUserId,
      getCondominioById,
      getCondominiosManuaisByUserId,
      getComunicacoesByUserId,
  getComunicacoesByCondominio,
  createComunicacao,
  updateComunicacao,
  getOcorrenciasByUserId,
  getOcorrenciasByCondominio,
  createOcorrencia,
  updateOcorrencia,
  getTarefasByUserId,
  createTarefa,
  getPropostasDecisaoByUserId,
  createPropostaDecisao,
  getTemplatesComunicacaoByUserId,
  createTemplateComunicacao,
  getNotificacoesByUserId,
  createNotificacao,
  getCategoriasComunicacao,
  createHistoricoAcao,
  getUserSetting,
  setUserSetting,
  deleteUserSetting,
  createSyncLogEntry,
  getSyncLogByUserId,
  getLastSync,
  upsertImproxyCondominio,
  getImproxyCondominiosByUserId,
  upsertImproxyOcorrencia,
  getImproxyOcorrenciasByUserId,
} from "./db";
import { ImproxyClient } from "./improxy-axios";
import { z } from "zod";
import { getCalendarEvents } from "./calendar-events";
import { estadoRouter } from "./routers/estado-router";
import { estadoCriticasRouter } from "./routers/estado-criticas-router";
import { assembleiasRouter, atasRouter, judicialRouter, inspecoesRouter, obrasRouter, extintoresRouter } from "./routers/modulos-router";
import { faturacaoRouter } from "./routers/faturacao-router";
import { sinistrosRouter } from "./routers/sinistros-router";
import { contratosRouter, sinistrosReembolsosRouter, chavesRouter } from "./routers/prioridade2-router";
import { quotaExtraRouter } from "./routers/quotaExtra-router";
import { fornecedoresRouter } from "./routers/fornecedores-router";
import { visitasRouter } from "./routers/visitas-router";
import { auditoriaRouter } from "./routers/auditoria-router";
import { relatoriosRouter } from "./routers/relatorios-router";
import { anexosRouter } from "./routers/anexos-router";
// Google OAuth removido - usando importação manual de emails

// Normalizar dados de improxyCondominios para compatibilidade com frontend
function normalizeImproxyCondominio(c: any) {
  return {
    ...c,
    nome: c.name,
    endereco: c.address,
    cidade: c.city,
    codigoPostal: c.zipCode,
  };
}

export const appRouter = router({
  system: systemRouter,
  calendar: calendarRouter,
  anexos: anexosRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============================================
  // Importação Manual de Comunicações
  // ============================================
  importacao: router({
    // Preparar texto colado para análise externa
    // Guardar comunicação analisada na BD
    guardar: protectedProcedure
      .input(z.object({
        assunto: z.string().min(1),
        corpo: z.string().optional(),
        remetente: z.string().optional(),
        destinatario: z.string().optional(),
        tipo: z.enum(["email_recebido", "email_enviado", "nota_interna"]).optional(),
        urgencia: z.enum(["baixa", "media", "alta", "critica"]).optional(),
        condominioId: z.number().optional(),
        informacoesExtraidas: z.any().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await createComunicacao({
          userId: ctx.user.id,
          assunto: input.assunto,
          corpo: input.corpo,
          remetente: input.remetente,
          destinatario: input.destinatario,
          tipo: input.tipo || "email_recebido",
          urgencia: input.urgencia || "media",
          condominioId: input.condominioId,
          dataRecepcao: new Date(),
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "importar_comunicacao",
          descricao: `Comunicação importada manualmente: ${input.assunto}`,
          tipoEntidade: "comunicacao",
          dadosDepois: input,
        });

        return result;
      }),


  }),

  // ============================================
  // Condomínios
  // ============================================
  condominios: router({
    listar: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return await db.select().from(condominios).where(eq(condominios.userId, ctx.user.id));
    }),
    listarComCodigo: protectedProcedure.query(async ({ ctx }) => {
      // Retorna TODOS os condomínios locais com código Improxy quando disponível
      // Ordenados por código numérico crescente (sem código vai para o fim)
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const rows = await db
        .select({
          id: condominios.id,
          nome: condominios.nome,
          morada: condominios.morada,
          codigo: improxyCondominios.code,
        })
        .from(condominios)
        .leftJoin(improxyCondominios, eq(improxyCondominios.localCondominioId, condominios.id))
        .where(eq(condominios.userId, ctx.user.id));
      // Ordenar: com código primeiro (numérico crescente), sem código no fim
      return rows.sort((a, b) => {
        const ca = a.codigo ? parseInt(a.codigo, 10) : Infinity;
        const cb = b.codigo ? parseInt(b.codigo, 10) : Infinity;
        return ca - cb;
      });
    }),
    list: protectedProcedure.query(async ({ ctx }) => {
      // Retornar condomínios locais com dados do Improxy
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      const improxyData = await getImproxyCondominiosByUserId(ctx.user.id);
      const result = [];
      
      for (const improxy of improxyData) {
        try {
          // improxy.localCondominioId é o mapeamento para condominios.id
          if (!improxy.localCondominioId) {
            console.warn(`Improxy ${improxy.id} sem localCondominioId`);
            continue;
          }
          
          const localData = await db.select().from(condominios).where(eq(condominios.id, improxy.localCondominioId)).limit(1);
          if (localData.length > 0) {
            // Retornar dados locais com informações do Improxy
            result.push({
              ...localData[0],
              improxyId: improxy.id,
              improxyName: improxy.name,
              improxyCode: improxy.code,
            });
          }
        } catch (error) {
          console.error(`Erro ao processar condomínio Improxy ${improxy.id}:`, error);
        }
      }
      
      // Ordenar por estado (ativos primeiro) e depois por código numérico
      return result.sort((a, b) => {
        // Ativos primeiro
        if (a.estado === "ativo" && b.estado !== "ativo") return -1;
        if (a.estado !== "ativo" && b.estado === "ativo") return 1;
        
        // Dentro do mesmo estado, ordenar por código numérico
        const codeA = parseInt(a.improxyCode || "0") || 0;
        const codeB = parseInt(b.improxyCode || "0") || 0;
        return codeA - codeB;
      });
    }),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        // Usar EXCLUSIVAMENTE condominios.id da tabela local
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const result = await db
          .select()
          .from(condominios)
          .where(eq(condominios.id, input.id))
          .limit(1);
        
        return result[0] || undefined;
      }),

    create: protectedProcedure
      .input(z.object({
        nome: z.string().min(1),
        morada: z.string().optional(),
        nif: z.string().optional(),
        endereco: z.string().optional(),
        cidade: z.string().optional(),
        codigoPostal: z.string().optional(),
        contactoPrincipal: z.string().optional(),
        emailCondominio: z.string().optional(),
        telefonePrincipal: z.string().optional(),
        numeroFracoes: z.number().optional(),
        seguroColetivo: z.boolean().optional(),
        iban: z.string().optional(),
        gestor: z.string().optional(),
        inicioExercicio: z.date().optional(),
        fimExercicio: z.date().optional(),
        administracaoInterna: z.boolean().optional(),
        estado: z.enum(["ativo", "inativo", "suspenso"]).optional(),
        dataConstituicao: z.date().optional(),
        notas: z.string().optional(),
        ativo: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Erro ao conectar a base de dados");
        const result = await db.insert(condominios as any).values({
          userId: ctx.user.id,
          ...input,
        } as any);
        return result;
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        nome: z.string().optional(),
        morada: z.string().optional(),
        nif: z.string().optional(),
        endereco: z.string().optional(),
        cidade: z.string().optional(),
        codigoPostal: z.string().optional(),
        contactoPrincipal: z.string().optional(),
        emailCondominio: z.string().optional(),
        telefonePrincipal: z.string().optional(),
        numeroFracoes: z.number().optional(),
        zonas: z.number().optional(),
        seguroColetivo: z.boolean().optional(),
        iban: z.string().optional(),
        gestor: z.string().optional(),
        inicioExercicio: z.date().optional(),
        fimExercicio: z.date().optional(),
        administracaoInterna: z.boolean().optional(),
        estado: z.enum(["ativo", "inativo", "suspenso"]).optional(),
        dataConstituicao: z.date().optional(),
        notas: z.string().optional(),
        ativo: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Erro ao conectar a base de dados");
        const { id, ...updateData } = input;
        const result = await db.update(condominios as any).set(updateData as any).where(eq((condominios as any).id, id));
        return result;
      }),
  }),

  // ============================================
  // Comunicações
  // ============================================
  comunicacoes: router({
    list: protectedProcedure
      .input(z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      }))
      .query(async ({ ctx, input }) => {
        return await getComunicacoesByUserId(ctx.user.id, input.limit, input.offset);
      }),

    byCondominio: protectedProcedure
      .input(z.object({ condominioId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await getComunicacoesByCondominio(ctx.user.id, input.condominioId);
      }),

    create: protectedProcedure
      .input(z.object({
        condominioId: z.number().optional(),
        assunto: z.string().min(1),
        corpo: z.string().optional(),
        remetente: z.string().optional(),
        destinatario: z.string().optional(),
        tipo: z.enum(["email_recebido", "email_enviado", "nota_interna"]).optional(),
        urgencia: z.enum(["baixa", "media", "alta", "critica"]).optional(),
        gmailId: z.string().optional(),
        dataRecepcao: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await createComunicacao({
          userId: ctx.user.id,
          ...input,
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "criar_comunicacao",
          descricao: `Criada comunicação: ${input.assunto}`,
          tipoEntidade: "comunicacao",
          dadosDepois: input,
        });

        return result;
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["nao_lido", "lido", "respondido", "arquivado"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await updateComunicacao(input.id, ctx.user.id, {
          status: input.status,
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "atualizar_status_comunicacao",
          descricao: `Status atualizado para: ${input.status}`,
          tipoEntidade: "comunicacao",
          idEntidade: input.id,
        });

        return result;
      }),
  }),

  // ============================================
  // Ocorrências
  // ============================================
  ocorrencias: router({
    list: protectedProcedure
      .input(z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      }))
      .query(async ({ ctx, input }) => {
        return await getOcorrenciasByUserId(ctx.user.id, input.limit, input.offset);
      }),

    byCondominio: protectedProcedure
      .input(z.object({ condominioId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await getOcorrenciasByCondominio(ctx.user.id, input.condominioId);
      }),

    create: protectedProcedure
      .input(z.object({
        condominioId: z.number(),
        titulo: z.string().min(1),
        descricao: z.string().optional(),
        tipo: z.enum(["obra", "quota", "reclamacao", "fornecedor", "assembleia", "outro"]).optional(),
        urgencia: z.enum(["baixa", "media", "alta", "critica"]).optional(),
        estadoExecucao: z.enum(["pendente", "em_curso", "finalizada"]).optional(),
        prazoConclusao: z.string().optional().transform(v => v ? new Date(v) : undefined),
        dataConclusaoReal: z.string().optional().transform(v => v ? new Date(v) : undefined),
        observacoesExecucao: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await createOcorrencia({
          userId: ctx.user.id,
          ...input,
        });

        await createNotificacao({
          userId: ctx.user.id,
          titulo: "Nova Ocorrência",
          mensagem: `Ocorrência criada: ${input.titulo}`,
          tipo: "info",
          condominioId: input.condominioId,
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "criar_ocorrencia",
          descricao: `Criada ocorrência: ${input.titulo}`,
          tipoEntidade: "ocorrencia",
          dadosDepois: input,
        });

        return result;
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        condominioId: z.number().optional(),
        titulo: z.string().min(1).optional(),
        descricao: z.string().optional(),
        tipo: z.enum(["obra", "quota", "reclamacao", "fornecedor", "assembleia", "outro"]).optional(),
        urgencia: z.enum(["baixa", "media", "alta", "critica"]).optional(),
        status: z.enum(["aberta", "em_progresso", "resolvida", "fechada"]).optional(),
        estadoExecucao: z.enum(["pendente", "em_curso", "finalizada"]).optional(),
        prazoConclusao: z.string().optional().transform(v => v ? new Date(v) : undefined),
        dataConclusaoReal: z.string().optional().transform(v => v ? new Date(v) : undefined),
        observacoesExecucao: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...updateData } = input;
        const result = await updateOcorrencia(id, ctx.user.id, updateData);

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "atualizar_ocorrencia",
          descricao: `Atualizada ocorrência: ${updateData.titulo || 'sem título'}`,
          tipoEntidade: "ocorrencia",
          dadosDepois: updateData,
        });

        return result;
      }),
  }),

  // ============================================
  // Tarefas
  // ============================================
  tarefas: router({
    list: protectedProcedure
      .input(z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      }))
      .query(async ({ ctx, input }) => {
        return await getTarefasByUserId(ctx.user.id, input.limit, input.offset);
      }),

    create: protectedProcedure
      .input(z.object({
        condominioId: z.number(),
        titulo: z.string().min(1),
        descricao: z.string().optional(),
        prioridade: z.enum(["baixa", "media", "alta", "critica"]).optional(),
        dataVencimento: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await createTarefa({
          userId: ctx.user.id,
          ...input,
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "criar_tarefa",
          descricao: `Criada tarefa: ${input.titulo}`,
          tipoEntidade: "tarefa",
          dadosDepois: input,
        });

        return result;
      }),
  }),

  // ============================================
  // Propostas de Decisão
  // ============================================
  propostasDecisao: router({
    list: protectedProcedure
      .input(z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      }))
      .query(async ({ ctx, input }) => {
        return await getPropostasDecisaoByUserId(ctx.user.id, input.limit, input.offset);
      }),

    create: protectedProcedure
      .input(z.object({
        condominioId: z.number(),
        ocorrenciaId: z.number().optional(),
        titulo: z.string().min(1),
        proposta: z.string().min(1),
        raciocinio: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await createPropostaDecisao({
          userId: ctx.user.id,
          ...input,
        });

        await createNotificacao({
          userId: ctx.user.id,
          titulo: "Nova Proposta de Decisão",
          mensagem: `Proposta gerada: ${input.titulo}`,
          tipo: "aviso",
          condominioId: input.condominioId,
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "criar_proposta_decisao",
          descricao: `Criada proposta: ${input.titulo}`,
          tipoEntidade: "proposta_decisao",
          dadosDepois: input,
        });

        return result;
      }),
  }),

  // ============================================
  // Templates de Comunicação
  // ============================================
  templates: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getTemplatesComunicacaoByUserId(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        nome: z.string().min(1),
        conteudo: z.string().min(1),
        categoria: z.string().optional(),
        descricao: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await createTemplateComunicacao({
          userId: ctx.user.id,
          ...input,
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "criar_template",
          descricao: `Criado template: ${input.nome}`,
          tipoEntidade: "template",
          dadosDepois: input,
        });

        return result;
      }),
  }),

  // ============================================
  // Notificações
  // ============================================
  notificacoes: router({
    list: protectedProcedure
      .input(z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ ctx, input }) => {
        return await getNotificacoesByUserId(ctx.user.id, input.limit, input.offset);
      }),
  }),

  // ============================================
  // Categorias
  // ============================================
  categorias: router({
    list: publicProcedure.query(async () => {
      return await getCategoriasComunicacao();
    }),
  }),

  // ============================================
  // Análise Externa
  // ============================================


  // ============================================
  // Análise Manual
  // ============================================


  // ============================================
  // Export CSV
  // ============================================
  exportar: router({
    comunicacoes: protectedProcedure
      .input(z.object({ limit: z.number().default(500) }))
      .query(async ({ ctx, input }) => {
        const data = await getComunicacoesByUserId(ctx.user.id, input.limit, 0);
        return data.map(c => ({
          id: c.id,
          assunto: c.assunto,
          remetente: c.remetente || '',
          destinatario: c.destinatario || '',
          tipo: c.tipo || '',
          urgencia: c.urgencia || '',
          status: c.status || '',
          dataRecepcao: c.dataRecepcao ? new Date(c.dataRecepcao).toLocaleDateString('pt-PT') : '',
          corpo: (c.corpo || '').substring(0, 200),
        }));
      }),

    ocorrencias: protectedProcedure
      .input(z.object({ limit: z.number().default(500) }))
      .query(async ({ ctx, input }) => {
        const data = await getOcorrenciasByUserId(ctx.user.id, input.limit, 0);
        return data.map(o => ({
          id: o.id,
          titulo: o.titulo,
          descricao: (o.descricao || '').substring(0, 200),
          tipo: o.tipo || '',
          urgencia: o.urgencia || '',
          status: o.status || '',
          responsavel: o.responsavel || '',
          dataAbertura: o.dataAbertura ? new Date(o.dataAbertura).toLocaleDateString('pt-PT') : '',
          dataResolucao: o.dataResolucao ? new Date(o.dataResolucao).toLocaleDateString('pt-PT') : '',
        }));
      }),

    condominios: protectedProcedure
      .query(async ({ ctx }) => {
        const data = await getCondominiosByUserId(ctx.user.id);
        return data.map(c => ({
          id: c.id,
          nome: c.name,
          endereco: c.address || '',
          cidade: c.city || '',
          codigoPostal: c.zipCode || '',
          email: '',
          telefone: '',
          fracoes: 0,
        }));
      }),

    tarefas: protectedProcedure
      .input(z.object({ limit: z.number().default(500) }))
      .query(async ({ ctx, input }) => {
        const data = await getTarefasByUserId(ctx.user.id, input.limit, 0);
        return data.map(t => ({
          id: t.id,
          titulo: t.titulo,
          descricao: (t.descricao || '').substring(0, 200),
          prioridade: t.prioridade || '',
          status: t.status || '',
          dataVencimento: t.dataVencimento ? new Date(t.dataVencimento).toLocaleDateString('pt-PT') : '',
        }));
      }),

    // Dashboard stats for charts
    dashboardStats: protectedProcedure
      .query(async ({ ctx }) => {
        const comunicacoes = await getComunicacoesByUserId(ctx.user.id, 500, 0);
        const ocorrencias = await getOcorrenciasByUserId(ctx.user.id, 500, 0);
        const tarefas = await getTarefasByUserId(ctx.user.id, 500, 0);

        // Comunicações por mês (últimos 6 meses)
        const now = new Date();
        const monthlyComms: { month: string; total: number }[] = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          const monthLabel = d.toLocaleDateString('pt-PT', { month: 'short', year: '2-digit' });
          const count = comunicacoes.filter(c => {
            if (!c.dataRecepcao) return false;
            const cd = new Date(c.dataRecepcao);
            return cd.getFullYear() === d.getFullYear() && cd.getMonth() === d.getMonth();
          }).length;
          monthlyComms.push({ month: monthLabel, total: count });
        }

        // Ocorrências por tipo
        const occByType: Record<string, number> = {};
        ocorrencias.forEach(o => {
          const tipo = o.tipo || 'outro';
          occByType[tipo] = (occByType[tipo] || 0) + 1;
        });

        // Ocorrências por urgência
        const occByUrgency: Record<string, number> = {};
        ocorrencias.forEach(o => {
          const urg = o.urgencia || 'media';
          occByUrgency[urg] = (occByUrgency[urg] || 0) + 1;
        });

        // Comunicações por urgência
        const commByUrgency: Record<string, number> = {};
        comunicacoes.forEach(c => {
          const urg = c.urgencia || 'media';
          commByUrgency[urg] = (commByUrgency[urg] || 0) + 1;
        });

        // Tarefas por status
        const tasksByStatus: Record<string, number> = {};
        tarefas.forEach(t => {
          const st = t.status || 'aberta';
          tasksByStatus[st] = (tasksByStatus[st] || 0) + 1;
        });

        // Comunicações por status
        const commByStatus: Record<string, number> = {};
        comunicacoes.forEach(c => {
          const st = c.status || 'nao_lido';
          commByStatus[st] = (commByStatus[st] || 0) + 1;
        });

        return {
          monthlyComms,
          occByType: Object.entries(occByType).map(([name, value]) => ({ name, value })),
          occByUrgency: Object.entries(occByUrgency).map(([name, value]) => ({ name, value })),
          commByUrgency: Object.entries(commByUrgency).map(([name, value]) => ({ name, value })),
          tasksByStatus: Object.entries(tasksByStatus).map(([name, value]) => ({ name, value })),
          commByStatus: Object.entries(commByStatus).map(([name, value]) => ({ name, value })),
          totals: {
            comunicacoes: comunicacoes.length,
            ocorrencias: ocorrencias.length,
            tarefas: tarefas.length,
            ocorrenciasAbertas: ocorrencias.filter(o => o.status === 'aberta' || o.status === 'em_progresso').length,
            tarefasPendentes: tarefas.filter(t => t.status === 'aberta' || t.status === 'em_progresso').length,
            comunicacoesNaoLidas: comunicacoes.filter(c => c.status === 'nao_lido').length,
          },
        };
      }),
  }),

  // Improxy Integration
  improxy: improxyRouterV3,

  // ============================================
  // Settings (credenciais guardadas)
  // ============================================
  settings: router({
    get: protectedProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ ctx, input }) => {
        const setting = await getUserSetting(ctx.user.id, input.key);
        if (!setting) return null;
        // Don't return encrypted values directly
        if (setting.encrypted) return { key: setting.settingKey, hasValue: true };
        return { key: setting.settingKey, value: setting.settingValue, hasValue: true };
      }),

    set: protectedProcedure
      .input(z.object({
        key: z.string(),
        value: z.string(),
        encrypted: z.boolean().default(false),
      }))
      .mutation(async ({ ctx, input }) => {
        await setUserSetting(ctx.user.id, input.key, input.value, input.encrypted);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await deleteUserSetting(ctx.user.id, input.key);
        return { success: true };
      }),

    getImproxyCredentials: protectedProcedure
      .query(async ({ ctx }) => {
        const email = await getUserSetting(ctx.user.id, 'improxy_email');
        const password = await getUserSetting(ctx.user.id, 'improxy_password');
        return {
          hasCredentials: !!(email?.settingValue && password?.settingValue),
          email: email?.settingValue || '',
        };
      }),

    saveImproxyCredentials: protectedProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        await setUserSetting(ctx.user.id, 'improxy_email', input.email, false);
        await setUserSetting(ctx.user.id, 'improxy_password', input.password, true);
        return { success: true };
      }),
  }),

  // ============================================
  // Sync Log
  // ============================================
  syncLog: router({
    list: protectedProcedure
      .input(z.object({
        provider: z.string().optional(),
        limit: z.number().default(20),
      }))
      .query(async ({ ctx, input }) => {
        return await getSyncLogByUserId(ctx.user.id, input.provider, input.limit);
      }),

    lastSync: protectedProcedure
      .input(z.object({ provider: z.string() }))
      .query(async ({ ctx, input }) => {
        return await getLastSync(ctx.user.id, input.provider);
      }),
  }),

  // ============================================
  // Improxy Data (cached)
  // ============================================
  improxyData: router({
    condominios: protectedProcedure
      .query(async ({ ctx }) => {
        return await getImproxyCondominiosByUserId(ctx.user.id);
      }),

    ocorrencias: protectedProcedure
      .query(async ({ ctx }) => {
        return await getImproxyOcorrenciasByUserId(ctx.user.id);
      }),

    syncNow: protectedProcedure
      .mutation(async ({ ctx }) => {
        const startTime = Date.now();
        const logs: string[] = [];

        try {
          // Get saved credentials
          const emailSetting = await getUserSetting(ctx.user.id, 'improxy_email');
          const passwordSetting = await getUserSetting(ctx.user.id, 'improxy_password');

          if (!emailSetting?.settingValue || !passwordSetting?.settingValue) {
            throw new Error('Credenciais do Improxy não configuradas. Vá a Definições para configurar.');
          }

          logs.push(`[INFO] Iniciando sincronização com Improxy...`);
          logs.push(`[INFO] Email: ${emailSetting.settingValue}`);

          const client = new ImproxyClient(
            'https://admin1.improxy.com',
            emailSetting.settingValue,
            passwordSetting.settingValue
          );

          // Login
          logs.push(`[INFO] Fazendo login no Improxy...`);
          const loginResult = await client.login();
          if (!loginResult.success) {
            throw new Error(`Login falhou: ${loginResult.error}`);
          }
          logs.push(`[OK] Login bem-sucedido!`);

          // Sync condominios
          logs.push(`[INFO] Obtendo condomínios...`);
          const condominiosData = await client.getCondominios();
          logs.push(`[OK] ${condominiosData.length} condomínios encontrados`);

          let newCondominios = 0;
          let updatedCondominios = 0;
          for (const c of condominiosData) {
            try {
              await upsertImproxyCondominio({
                userId: ctx.user.id,
                improxyId: c.id,
                code: c.code,
                name: c.name || 'Sem nome',
                vatNumber: c.vatNumber,
                address: c.address?.address,
                zipCode: c.address?.zipCode,
                city: c.address?.zipLocation,
                isPremium: c.isPremiumCondominium || false,
                managers: c.managers,
                rawData: c,
              });
              newCondominios++;
            } catch (e: any) {
              logs.push(`[WARN] Erro ao guardar condomínio ${c.name}: ${e.message}`);
            }
          }
          logs.push(`[OK] ${newCondominios} condomínios sincronizados`);

          // Sync ocorrencias
          logs.push(`[INFO] Obtendo ocorrências...`);
          const ocorrenciasData = await client.getOcorrencias();
          logs.push(`[OK] ${ocorrenciasData.length} ocorrências encontradas`);

          let newOcorrencias = 0;
          for (const o of ocorrenciasData) {
            try {
              await upsertImproxyOcorrencia({
                userId: ctx.user.id,
                improxyId: o.id,
                improxyCondominioId: o.condominium_id,
                subject: o.subject,
                description: o.description,
                typeDescription: o.type_description,
                startDate: o.start_date ? new Date(o.start_date) : undefined,
                closeDate: o.close_date ? new Date(o.close_date) : undefined,
                reportedBy: o.reported_by?.map((r: any) => r.name).join(', '),
                rawData: o,
              });
              newOcorrencias++;
            } catch (e: any) {
              logs.push(`[WARN] Erro ao guardar ocorrência ${o.subject}: ${e.message}`);
            }
          }
          logs.push(`[OK] ${newOcorrencias} ocorrências sincronizadas`);

          const duration = Date.now() - startTime;
          logs.push(`[OK] Sincronização concluída em ${duration}ms`);

          // Save sync log
          await createSyncLogEntry({
            userId: ctx.user.id,
            provider: 'improxy',
            status: 'success',
            totalItems: condominiosData.length + ocorrenciasData.length,
            newItems: newCondominios + newOcorrencias,
            duration,
            details: { condominios: condominiosData.length, ocorrencias: ocorrenciasData.length },
          });

          return {
            success: true,
            condominios: condominiosData.length,
            ocorrencias: ocorrenciasData.length,
            duration,
            logs,
          };
        } catch (error: any) {
          const duration = Date.now() - startTime;
          logs.push(`[ERROR] ${error.message}`);

          await createSyncLogEntry({
            userId: ctx.user.id,
            provider: 'improxy',
            status: 'error',
            errorMessage: error.message,
            duration,
          });

          return {
            success: false,
            error: error.message,
            duration,
            logs,
          };
        }
      }),
  }),


  estado: estadoRouter,
  estadoCriticas: estadoCriticasRouter,
  assembleias: assembleiasRouter,
  atas: atasRouter,
  judicial: judicialRouter,
  sinistros: sinistrosRouter,
  inspecoes: inspecoesRouter,
  obras: obrasRouter,
  faturacao: faturacaoRouter,
  extintores: extintoresRouter,
  contratos: contratosRouter,
  sinistrosReembolsos: sinistrosReembolsosRouter,
  chaves: chavesRouter,
  visitas: visitasRouter,
  quotaExtra: quotaExtraRouter,
  fornecedores: fornecedoresRouter,
  calendario: router({
    events: protectedProcedure
      .input(z.object({
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(async ({ ctx, input }) => {
        return await getCalendarEvents(ctx.user.id, input.startDate, input.endDate);
      }),
  }),
  auditoria: auditoriaRouter,
  relatorios: relatoriosRouter,
});

export type AppRouter = typeof appRouter;
