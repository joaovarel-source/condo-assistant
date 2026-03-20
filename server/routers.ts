import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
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
import { invokeLLM } from "./_core/llm";
// Google OAuth removido - usando importação manual de emails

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
  // Importação Manual de Comunicações (com análise LLM)
  // ============================================
  importacao: router({
    // Analisar texto colado (email, carta, etc.) com LLM do Manus
    analisarTexto: protectedProcedure
      .input(z.object({
        texto: z.string().min(10, "O texto deve ter pelo menos 10 caracteres"),
        condominioId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `Você é um assistente especializado em gestão de condomínios em Portugal. Analise o seguinte texto (que pode ser um e-mail, carta, reclamação, aviso, etc.) e extraia as informações relevantes.

Retorne um JSON com:
- assunto: resumo breve do assunto principal (max 100 caracteres)
- remetente: quem enviou/escreveu (se identificável)
- destinatario: a quem se destina (se identificável)
- tipo: classificação (email_recebido, email_enviado, nota_interna)
- urgencia: nível de urgência (baixa, media, alta, critica)
- categoria: categoria principal (obra, quota, reclamacao, fornecedor, assembleia, manutencao, seguro, legal, outro)
- resumo: resumo detalhado em 2-3 frases
- acoes_sugeridas: lista de até 3 ações recomendadas
- palavras_chave: lista de até 5 palavras-chave relevantes`,
              },
              {
                role: "user",
                content: input.texto,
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
                    assunto: { type: "string" },
                    remetente: { type: "string" },
                    destinatario: { type: "string" },
                    tipo: { type: "string" },
                    urgencia: { type: "string" },
                    categoria: { type: "string" },
                    resumo: { type: "string" },
                    acoes_sugeridas: { type: "array", items: { type: "string" } },
                    palavras_chave: { type: "array", items: { type: "string" } },
                  },
                  required: ["assunto", "remetente", "destinatario", "tipo", "urgencia", "categoria", "resumo", "acoes_sugeridas", "palavras_chave"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0]?.message.content;
          const analise = typeof content === "string" ? JSON.parse(content) : content;

          return { success: true, analise };
        } catch (error: any) {
          console.error("[Importação] Erro na análise LLM:", error);
          return { success: false, error: error.message };
        }
      }),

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

    // Upload de ficheiro (PDF, imagem) e análise com LLM
    analisarFicheiro: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileUrl: z.string(),
        mimeType: z.string(),
        condominioId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          // Usar LLM com capacidade de ficheiros
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `Você é um assistente especializado em gestão de condomínios em Portugal. Analise o documento anexo e extraia as informações relevantes para gestão de condomínios.

Retorne um JSON com:
- assunto: resumo breve do assunto principal (max 100 caracteres)
- remetente: quem enviou/escreveu (se identificável)
- destinatario: a quem se destina (se identificável)
- tipo: classificação (email_recebido, email_enviado, nota_interna)
- urgencia: nível de urgência (baixa, media, alta, critica)
- categoria: categoria principal (obra, quota, reclamacao, fornecedor, assembleia, manutencao, seguro, legal, outro)
- resumo: resumo detalhado em 2-3 frases
- acoes_sugeridas: lista de até 3 ações recomendadas
- palavras_chave: lista de até 5 palavras-chave relevantes`,
              },
              {
                role: "user",
                content: [
                  {
                    type: "text" as const,
                    text: `Analise este documento: ${input.fileName}`,
                  },
                  input.mimeType.startsWith("image/") ? {
                    type: "image_url" as const,
                    image_url: { url: input.fileUrl },
                  } : {
                    type: "file_url" as const,
                    file_url: { url: input.fileUrl, mime_type: input.mimeType as any },
                  },
                ],
              },
            ],
            response_format: {
              type: "json_schema" as const,
              json_schema: {
                name: "analise_documento",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    assunto: { type: "string" },
                    remetente: { type: "string" },
                    destinatario: { type: "string" },
                    tipo: { type: "string" },
                    urgencia: { type: "string" },
                    categoria: { type: "string" },
                    resumo: { type: "string" },
                    acoes_sugeridas: { type: "array", items: { type: "string" } },
                    palavras_chave: { type: "array", items: { type: "string" } },
                  },
                  required: ["assunto", "remetente", "destinatario", "tipo", "urgencia", "categoria", "resumo", "acoes_sugeridas", "palavras_chave"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0]?.message.content;
          const analise = typeof content === "string" ? JSON.parse(content) : content;

          return { success: true, analise };
        } catch (error: any) {
          console.error("[Importação] Erro na análise de ficheiro:", error);
          return { success: false, error: error.message };
        }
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

  // ============================================
  // Assistente IA Conversacional
  // ============================================
  assistente: router({
    chat: protectedProcedure
      .input(z.object({
        messages: z.array(z.object({
          role: z.enum(["system", "user", "assistant"]),
          content: z.string(),
        })),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          // Fetch user context data for the AI
          const userCondominios = await getCondominiosByUserId(ctx.user.id);
          const userOcorrencias = await getOcorrenciasByUserId(ctx.user.id, 20, 0);
          const userComunicacoes = await getComunicacoesByUserId(ctx.user.id, 20, 0);
          const userTarefas = await getTarefasByUserId(ctx.user.id, 20, 0);
          const userPropostas = await getPropostasDecisaoByUserId(ctx.user.id, 10, 0);
          const improxyConds = await getImproxyCondominiosByUserId(ctx.user.id);

          const contextSummary = `
DADOS DO UTILIZADOR (${ctx.user.name || 'Gestor'}):

CONDOMINIOS LOCAIS (${userCondominios.length}):
${userCondominios.map(c => `- ${c.nome} (${c.endereco || 'sem endereco'}, ${c.cidade || ''}) - ${c.numeroFracoes || '?'} fracoes`).join('\n')}

CONDOMINIOS IMPROXY (${improxyConds.length}):
${improxyConds.map(c => `- ${c.name} (${c.address || 'sem endereco'}, ${c.city || ''}) - NIF: ${c.vatNumber || 'N/A'}`).join('\n')}

OCORRENCIAS RECENTES (${userOcorrencias.length}):
${userOcorrencias.slice(0, 10).map(o => `- [${o.urgencia}/${o.status}] ${o.titulo}: ${(o.descricao || '').substring(0, 100)}`).join('\n')}

COMUNICACOES RECENTES (${userComunicacoes.length}):
${userComunicacoes.slice(0, 10).map(c => `- [${c.urgencia}/${c.status}] ${c.assunto} (de: ${c.remetente || 'desconhecido'})`).join('\n')}

TAREFAS (${userTarefas.length}):
${userTarefas.slice(0, 10).map(t => `- [${t.prioridade}/${t.status}] ${t.titulo}${t.dataVencimento ? ' - Vence: ' + new Date(t.dataVencimento).toLocaleDateString('pt-PT') : ''}`).join('\n')}

PROPOSTAS DE DECISAO (${userPropostas.length}):
${userPropostas.slice(0, 5).map(p => `- [${p.status}] ${p.titulo}: ${(p.proposta || '').substring(0, 100)}`).join('\n')}
`;

          const systemMessage = {
            role: "system" as const,
            content: `Voce e o CondoAssist, um assistente inteligente especializado em gestao de condominios em Portugal. Responde sempre em portugues europeu.

O seu papel e:
- Ajudar o gestor a entender o estado dos seus condominios
- Responder a perguntas sobre comunicacoes, ocorrencias, tarefas e propostas
- Sugerir acoes e prioridades com base nos dados
- Redigir rascunhos de comunicacoes quando pedido
- Explicar legislacao relevante de condominios em Portugal
- Nunca tomar decisoes autonomamente - apenas sugerir e informar

Dados atuais do gestor:
${contextSummary}

Responda de forma concisa, profissional e util. Use markdown para formatar as respostas.`,
          };

          // Build messages array with system context
          const llmMessages = [
            systemMessage,
            ...input.messages.filter(m => m.role !== "system"),
          ];

          const response = await invokeLLM({ messages: llmMessages });
          const rawContent = response.choices[0]?.message.content;
          const content = typeof rawContent === 'string' ? rawContent : (rawContent ? JSON.stringify(rawContent) : "Desculpe, nao consegui processar o seu pedido.");
          return { content };
        } catch (error: any) {
          console.error("[Assistente] Erro no chat:", error);
          return { content: "Ocorreu um erro ao processar o seu pedido. Por favor tente novamente." };
        }
      }),
  }),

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
          nome: c.nome,
          endereco: c.endereco || '',
          cidade: c.cidade || '',
          codigoPostal: c.codigoPostal || '',
          email: c.emailCondominio || '',
          telefone: c.telefonePrincipal || '',
          fracoes: c.numeroFracoes || 0,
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

  // ============================================
  // Cruzamento Gmail + Improxy
  // ============================================
  cruzamento: router({
    analisar: protectedProcedure
      .mutation(async ({ ctx }) => {
        try {
          // Get all communications and improxy condominios
          const comunicacoesData = await getComunicacoesByUserId(ctx.user.id, 200, 0);
          const improxyConds = await getImproxyCondominiosByUserId(ctx.user.id);

          if (comunicacoesData.length === 0) {
            return { success: false, message: 'Sem comunicações para cruzar. Sincronize o Gmail primeiro.' };
          }
          if (improxyConds.length === 0) {
            return { success: false, message: 'Sem condomínios do Improxy. Sincronize o Improxy primeiro.' };
          }

          // Build condominio names list for LLM
          const condNames = improxyConds.map(c => `ID:${c.improxyId} - ${c.name} (${c.address || 'sem endereço'})`);

          // Analyze each unlinked communication
          const unlinked = comunicacoesData.filter(c => !c.condominioId);
          let matched = 0;
          const results: any[] = [];

          for (const com of unlinked.slice(0, 20)) { // Process max 20 at a time
            try {
              const response = await invokeLLM({
                messages: [
                  {
                    role: 'system',
                    content: `Você é um assistente de gestão de condomínios. Analise o email e identifique a qual condomínio pertence.\n\nCondomínios disponíveis:\n${condNames.join('\n')}\n\nRetorne o ID do condomínio mais provável ou 0 se não conseguir identificar.`,
                  },
                  {
                    role: 'user',
                    content: `Assunto: ${com.assunto}\nDe: ${com.remetente || 'desconhecido'}\nCorpo: ${(com.corpo || '').substring(0, 500)}`,
                  },
                ],
                response_format: {
                  type: 'json_schema' as const,
                  json_schema: {
                    name: 'cruzamento_resultado',
                    strict: true,
                    schema: {
                      type: 'object',
                      properties: {
                        condominioId: { type: 'number', description: 'ID do condomínio Improxy ou 0' },
                        confianca: { type: 'string', description: 'alta, media ou baixa' },
                        razao: { type: 'string', description: 'Razão da associação' },
                      },
                      required: ['condominioId', 'confianca', 'razao'],
                      additionalProperties: false,
                    },
                  },
                },
              });

              const content = response.choices[0]?.message.content;
              const parsed = typeof content === 'string' ? JSON.parse(content) : content;

              if (parsed.condominioId > 0) {
                matched++;
                results.push({
                  comunicacaoId: com.id,
                  assunto: com.assunto,
                  condominioId: parsed.condominioId,
                  confianca: parsed.confianca,
                  razao: parsed.razao,
                });
              }
            } catch (e) {
              // Skip individual errors
            }
          }

          return {
            success: true,
            totalEmails: comunicacoesData.length,
            unlinkedEmails: unlinked.length,
            matched,
            results,
          };
        } catch (error: any) {
          return { success: false, message: error.message };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
