import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { gmailRouter } from "./gmail-router";
import { improxyRouter } from "./improxy-router";
import { improxyRouterV3 } from "./improxy-router-v3";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  getCondominiosByUserId,
  getCondominioById,
  createCondominio,
  getComunicacoesByUserId,
  getComunicacoesByCondominio,
  createComunicacao,
  updateComunicacao,
  getOcorrenciasByUserId,
  getOcorrenciasByCondominio,
  createOcorrencia,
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
} from "./db";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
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
  // Condomínios
  // ============================================
  condominios: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getCondominiosByUserId(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return await getCondominioById(input.id, ctx.user.id);
      }),

    create: protectedProcedure
      .input(z.object({
        nome: z.string().min(1),
        endereco: z.string().optional(),
        cidade: z.string().optional(),
        codigoPostal: z.string().optional(),
        contactoPrincipal: z.string().optional(),
        emailCondominio: z.string().email().optional(),
        telefonePrincipal: z.string().optional(),
        numeroFracoes: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await createCondominio({
          userId: ctx.user.id,
          ...input,
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "criar_condominio",
          descricao: `Criado condomínio: ${input.nome}`,
          tipoEntidade: "condominio",
          dadosDepois: input,
        });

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
  // IA & Análise
  // ============================================
  ia: router({
    analisarComunicacao: protectedProcedure
      .input(z.object({
        assunto: z.string(),
        corpo: z.string(),
      }))
      .mutation(async ({ input }) => {
        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `Você é um assistente especializado em gestão de condomínios. Analise a seguinte comunicação e extraia informações-chave em JSON.
                
Retorne um JSON com os seguintes campos:
- categoria: (obra|quota|reclamacao|fornecedor|assembleia|outro)
- urgencia: (baixa|media|alta|critica)
- resumo: resumo breve do conteúdo
- acoes_sugeridas: lista de ações sugeridas
- palavras_chave: lista de palavras-chave importantes`,
              },
              {
                role: "user",
                content: `Assunto: ${input.assunto}\n\nCorpo: ${input.corpo}`,
              },
            ],
            response_format: {
              type: "json_schema" as const,
              json_schema: {
                name: "analise_comunicacao",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    categoria: { type: "string" },
                    urgencia: { type: "string" },
                    resumo: { type: "string" },
                    acoes_sugeridas: { type: "array", items: { type: "string" } },
                    palavras_chave: { type: "array", items: { type: "string" } },
                  },
                  required: ["categoria", "urgencia", "resumo", "acoes_sugeridas", "palavras_chave"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0]?.message.content;
          if (typeof content === "string") {
            return JSON.parse(content);
          }
          return content;
        } catch (error) {
          console.error("Erro ao analisar comunicação:", error);
          throw error;
        }
      }),

    gerarPropostasDecisao: protectedProcedure
      .input(z.object({
        ocorrenciaDescricao: z.string(),
        historico: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `Você é um assistente especializado em gestão de condomínios. Baseado na descrição da ocorrência e histórico, gere propostas de decisão.
                
Retorne um JSON com um array de propostas, cada uma com:
- titulo: título breve da proposta
- proposta: descrição detalhada da ação proposta
- raciocinio: explicação do raciocínio por trás da proposta
- risco: avaliação de risco (baixo|medio|alto)`,
              },
              {
                role: "user",
                content: `Ocorrência: ${input.ocorrenciaDescricao}\n\nHistórico: ${input.historico || "Sem histórico disponível"}`,
              },
            ],
            response_format: {
              type: "json_schema" as const,
              json_schema: {
                name: "propostas_decisao",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    propostas: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          titulo: { type: "string" },
                          proposta: { type: "string" },
                          raciocinio: { type: "string" },
                          risco: { type: "string" },
                        },
                        required: ["titulo", "proposta", "raciocinio", "risco"],
                        additionalProperties: false,
                      },
                    },
                  },
                  required: ["propostas"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0]?.message.content;
          if (typeof content === "string") {
            return JSON.parse(content);
          }
          return content;
        } catch (error) {
          console.error("Erro ao gerar propostas:", error);
          throw error;
        }
      }),

    sugerirRedacao: protectedProcedure
      .input(z.object({
        tipo: z.string(),
        contexto: z.string(),
        tom: z.enum(["formal", "profissional", "amigavel"]).optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `Você é um assistente especializado em redação de comunicações para gestão de condomínios. Gere uma sugestão de redação profissional.
                
Retorne um JSON com:
- assunto: sugestão de assunto
- corpo: sugestão de corpo do e-mail
- tom: tom utilizado`,
              },
              {
                role: "user",
                content: `Tipo de comunicação: ${input.tipo}\nContexto: ${input.contexto}\nTom desejado: ${input.tom || "profissional"}`,
              },
            ],
            response_format: {
              type: "json_schema" as const,
              json_schema: {
                name: "sugestao_redacao",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    assunto: { type: "string" },
                    corpo: { type: "string" },
                    tom: { type: "string" },
                  },
                  required: ["assunto", "corpo", "tom"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0]?.message.content;
          if (typeof content === "string") {
            return JSON.parse(content);
          }
          return content;
        } catch (error) {
          console.error("Erro ao sugerir redação:", error);
          throw error;
        }
      }),
  }),

  // Gmail Integration
  gmail: gmailRouter,

  // Improxy Integration
  improxy: improxyRouterV3,
});

export type AppRouter = typeof appRouter;
