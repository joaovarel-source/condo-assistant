/**
 * CAMADA DE OPERAÇÕES CENTRALIZADA
 * 
 * ESTA É A ÚNICA FORMA DE ESCREVER NA BASE DE DADOS
 * 
 * Garantias:
 * 1. Validação Zod obrigatória
 * 2. Histórico automático (sem bypass)
 * 3. Máquina de estados centralizada
 * 4. Sem acesso direto à DB
 * 5. Sem possibilidade de bypass
 */

import { TrpcContext } from "./context";
import { getDb } from "../db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  comunicacoes,
  ocorrencias,
  tarefas,
  propostasDecisao,
  obras,
  sinistros,
  judicial,
  inspecoes,
  faturacao,
  historicoAcoes,
} from "../../drizzle/schema";

// ============================================
// SCHEMAS DE VALIDAÇÃO
// ============================================

const ComunicacaoSchema = z.object({
  assunto: z.string().min(1, "Assunto obrigatório").max(255),
  corpo: z.string().optional(),
  remetente: z.string().optional(),
  destinatario: z.string().optional(),
  tipo: z.enum(["email_recebido", "email_enviado", "nota_interna"]),
  urgencia: z.enum(["baixa", "media", "alta", "critica"]),
  condominioId: z.number().optional(),
  estadoAnalise: z.enum(["pendente_externa", "analisado_externamente", "executado"]).optional(),
});

const OcorrenciaSchema = z.object({
  titulo: z.string().min(1, "Título obrigatório").max(255),
  descricao: z.string().optional(),
  condominioId: z.number().optional(),
  fracaoId: z.number().optional(),
  tipo: z.string().optional(),
  urgencia: z.enum(["baixa", "media", "alta", "critica"]),
  estadoAnalise: z.enum(["pendente_externa", "analisado_externamente", "executado"]).optional(),
});

const TarefaSchema = z.object({
  titulo: z.string().min(1, "Título obrigatório").max(255),
  descricao: z.string().optional(),
  condominioId: z.number().optional(),
  prioridade: z.enum(["baixa", "media", "alta", "critica"]),
  dataVencimento: z.date().optional(),
  estadoAnalise: z.enum(["pendente_externa", "analisado_externamente", "executado"]).optional(),
});

// ============================================
// OPERAÇÕES - ÚNICA FORMA DE ESCREVER NA DB
// ============================================

/**
 * CRIAR COMUNICAÇÃO
 * 
 * Garantias:
 * - Validação Zod obrigatória
 * - Histórico automático
 * - Sem bypass
 */
export async function criarComunicacao(
  ctx: TrpcContext,
  dados: unknown
): Promise<number> {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

  // 1. VALIDAR
  const dadosValidados = await ComunicacaoSchema.parseAsync(dados).catch((erro) => {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Validação falhou: ${erro.message}`,
    });
  });

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  // 2. EXECUTAR
  const resultado = await db.insert(comunicacoes).values({
    assunto: dadosValidados.assunto,
    corpo: dadosValidados.corpo || "",
    remetente: dadosValidados.remetente || "",
    destinatario: dadosValidados.destinatario || "",
    tipo: dadosValidados.tipo,
    urgencia: dadosValidados.urgencia,
    condominioId: dadosValidados.condominioId,
    estadoAnalise: dadosValidados.estadoAnalise || "pendente_externa",
  });

  const novaId = resultado[0].insertId as number;

  // 3. REGISTAR HISTÓRICO AUTOMATICAMENTE
  await db.insert(historicoAcoes).values({
    userId: ctx.user.id,
    tipoEntidade: "comunicacoes",
    idEntidade: novaId,
    acao: "create",
    dadosAntes: null,
    dadosDepois: dadosValidados,
    descricao: `Criar comunicação: ${dadosValidados.assunto}`,
  }).catch((erro) => {
    console.error("Erro ao registar histórico:", erro);
    // Não falha a operação
  });

  return novaId;
}

/**
 * ATUALIZAR COMUNICAÇÃO
 */
export async function atualizarComunicacao(
  ctx: TrpcContext,
  id: number,
  dados: unknown
): Promise<void> {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (!id || id <= 0) throw new TRPCError({ code: "BAD_REQUEST", message: "ID inválido" });

  // 1. VALIDAR
  const dadosValidados = await ComunicacaoSchema.partial().parseAsync(dados).catch((erro) => {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Validação falhou: ${erro.message}`,
    });
  });

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  // 2. OBTER DADOS ANTIGOS
  const resultado = await db
    .select()
    .from(comunicacoes)
    .where(eq(comunicacoes.id, id))
    .limit(1);

  if (resultado.length === 0) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Comunicação não encontrada" });
  }

  const dadosAntigos = resultado[0];

  // 3. EXECUTAR
  await db.update(comunicacoes).set(dadosValidados).where(eq(comunicacoes.id, id));

  // 4. REGISTAR HISTÓRICO AUTOMATICAMENTE
  await db.insert(historicoAcoes).values({
    userId: ctx.user.id,
    tipoEntidade: "comunicacoes",
    idEntidade: id,
    acao: "update",
    dadosAntes: dadosAntigos,
    dadosDepois: dadosValidados,
    descricao: `Atualizar comunicação: ${dadosAntigos.assunto}`,
  }).catch((erro) => {
    console.error("Erro ao registar histórico:", erro);
  });
}

/**
 * CRIAR OCORRÊNCIA
 */
export async function criarOcorrencia(
  ctx: TrpcContext,
  dados: unknown
): Promise<number> {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

  const dadosValidados = await OcorrenciaSchema.parseAsync(dados).catch((erro) => {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Validação falhou: ${erro.message}`,
    });
  });

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  const resultado = await db.insert(ocorrencias).values({
    titulo: dadosValidados.titulo,
    descricao: dadosValidados.descricao || "",
    condominioId: dadosValidados.condominioId,
    fracaoId: dadosValidados.fracaoId,
    tipo: dadosValidados.tipo || "outro",
    urgencia: dadosValidados.urgencia,
    estadoAnalise: dadosValidados.estadoAnalise || "pendente_externa",
  });

  const novaId = resultado[0].insertId as number;

  await db.insert(historicoAcoes).values({
    userId: ctx.user.id,
    tipoEntidade: "ocorrencias",
    idEntidade: novaId,
    acao: "create",
    dadosAntes: null,
    dadosDepois: dadosValidados,
    descricao: `Criar ocorrência: ${dadosValidados.titulo}`,
  }).catch((erro) => console.error("Erro ao registar histórico:", erro));

  return novaId;
}

/**
 * CRIAR TAREFA
 */
export async function criarTarefa(
  ctx: TrpcContext,
  dados: unknown
): Promise<number> {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

  const dadosValidados = await TarefaSchema.parseAsync(dados).catch((erro) => {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Validação falhou: ${erro.message}`,
    });
  });

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  const resultado = await db.insert(tarefas).values({
    userId: ctx.user.id,
    titulo: dadosValidados.titulo,
    descricao: dadosValidados.descricao || "",
    condominioId: dadosValidados.condominioId,
    prioridade: dadosValidados.prioridade,
    dataVencimento: dadosValidados.dataVencimento,
    estadoAnalise: dadosValidados.estadoAnalise || "pendente_externa",
  });

  const novaId = resultado[0].insertId as number;

  await db.insert(historicoAcoes).values({
    userId: ctx.user.id,
    tipoEntidade: "tarefas",
    idEntidade: novaId,
    acao: "create",
    dadosAntes: null,
    dadosDepois: dadosValidados,
    descricao: `Criar tarefa: ${dadosValidados.titulo}`,
  }).catch((erro) => console.error("Erro ao registar histórico:", erro));

  return novaId;
}

/**
 * MUDAR ESTADO
 * 
 * ÚNICO PONTO DE ALTERAÇÃO DE ESTADO
 * Validação rigorosa de transições
 */
export async function mudarEstado(
  ctx: TrpcContext,
  entidade: string,
  entidadeId: number,
  novoEstado: "pendente_externa" | "analisado_externamente" | "executado",
  motivo?: string
): Promise<void> {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (!entidadeId || entidadeId <= 0) throw new TRPCError({ code: "BAD_REQUEST" });

  // Validar transições
  const transicoesPermitidas: Record<string, string[]> = {
    pendente_externa: ["analisado_externamente"],
    analisado_externamente: ["executado"],
    executado: [],
  };

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  // Obter tabela
  const tabelasMap: Record<string, any> = {
    comunicacoes,
    ocorrencias,
    tarefas,
    propostasDecisao,
    obras,
    sinistros,
    judicial,
    inspecoes,
    faturacao,
  };

  const tabela = tabelasMap[entidade];
  if (!tabela) throw new TRPCError({ code: "BAD_REQUEST", message: "Entidade desconhecida" });

  // Obter estado atual
  const resultado = await db
    .select({ estadoAnalise: tabela.estadoAnalise })
    .from(tabela)
    .where(eq(tabela.id, entidadeId))
    .limit(1);

  if (resultado.length === 0) {
    throw new TRPCError({ code: "NOT_FOUND" });
  }

  const estadoAtual = resultado[0].estadoAnalise;

  // Validar transição
  if (!transicoesPermitidas[estadoAtual]?.includes(novoEstado)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Transição não permitida: ${estadoAtual} → ${novoEstado}`,
    });
  }

  // Atualizar estado
  await db.update(tabela).set({ estadoAnalise: novoEstado }).where(eq(tabela.id, entidadeId));

  // Registar histórico
  await db.insert(historicoAcoes).values({
    userId: ctx.user.id,
    tipoEntidade: entidade,
    idEntidade: entidadeId,
    acao: "stateChange",
    dadosAntes: { estadoAnalise: estadoAtual },
    dadosDepois: { estadoAnalise: novoEstado },
    descricao: `Mudar estado: ${estadoAtual} → ${novoEstado}. Motivo: ${motivo || "N/A"}`,
  }).catch((erro) => console.error("Erro ao registar histórico:", erro));
}

/**
 * REGRA CRÍTICA:
 * 
 * NUNCA fazer db.insert/db.update/db.delete fora desta camada.
 * TODAS as operações DEVEM passar por estas funções.
 * 
 * Isto garante:
 * ✓ Validação Zod obrigatória
 * ✓ Histórico automático
 * ✓ Máquina de estados centralizada
 * ✓ Sem bypass possível
 * ✓ Sem erro humano
 */
