/**
 * FUNÇÃO CENTRAL DE TRANSIÇÃO DE ESTADO
 * 
 * Esta é a ÚNICA forma de alterar estado no sistema.
 * Impossível fazer bypass - todas as transições passam por aqui.
 * 
 * Garantias:
 * - Validação rigorosa de transições
 * - Histórico obrigatório
 * - Sem exceções
 */

import { TrpcContext } from "./context";
import { getDb } from "../db";
import { EstadoAnalise, validarTransicao } from "./state-machine";
import { registarAuditoria } from "./audit-middleware";
import { eq } from "drizzle-orm";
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
} from "../../drizzle/schema";
import { TRPCError } from "@trpc/server";

export type EntidadeOperacional =
  | "comunicacoes"
  | "ocorrencias"
  | "tarefas"
  | "propostasDecisao"
  | "obras"
  | "sinistros"
  | "judicial"
  | "inspecoes"
  | "faturacao";

interface TransicaoRequest {
  entidade: EntidadeOperacional;
  entidadeId: number;
  novoEstado: EstadoAnalise;
  motivo?: string;
  ctx: TrpcContext;
}

/**
 * FUNÇÃO CENTRAL - ÚNICA FORMA DE ALTERAR ESTADO
 * 
 * Garantias:
 * 1. Valida transição antes de executar
 * 2. Registra histórico obrigatoriamente
 * 3. Sem exceções - tudo passa por aqui
 * 4. Impossível saltar estados
 * 5. Impossível regressar de estado
 */
export async function transicionarEstadoCentral(req: TransicaoRequest): Promise<void> {
  const db = await getDb();
  const { entidade, entidadeId, novoEstado, motivo, ctx } = req;

  // 1. VALIDAÇÃO RIGOROSA
  if (!ctx.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Utilizador não autenticado",
    });
  }

  if (!entidadeId || entidadeId <= 0) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "ID da entidade inválido",
    });
  }

  // 2. OBTER ESTADO ATUAL
  const estadoAtual = await obterEstadoAtual(db, entidade, entidadeId);

  if (!estadoAtual) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: `Entidade ${entidade} com ID ${entidadeId} não encontrada`,
    });
  }

  // 3. VALIDAR TRANSIÇÃO
  const validacao = validarTransicao(estadoAtual, novoEstado);

  if (!validacao.valido) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: validacao.erro || "Transição de estado não permitida",
    });
  }

  // 4. EXECUTAR TRANSIÇÃO NA DB
  await atualizarEstado(db, entidade, entidadeId, novoEstado);

  // 5. REGISTAR HISTÓRICO OBRIGATORIAMENTE
  await registarAuditoria({
    userId: ctx.user.id,
    acao: "estado",
    entidade,
    entidadeId,
    dadosAntes: { estadoAnalise: estadoAtual },
    dadosDepois: { estadoAnalise: novoEstado },
    motivo,
  });
}

/**
 * Obter estado atual da entidade
 */
async function obterEstadoAtual(
  db: Awaited<ReturnType<typeof getDb>>,
  entidade: EntidadeOperacional,
  entidadeId: number
): Promise<EstadoAnalise | null> {
  if (!db) throw new Error("Database not connected");
  const tabela = obterTabela(entidade);

  const resultado = await db
    .select({ estadoAnalise: tabela.estadoAnalise })
    .from(tabela)
    .where(eq(tabela.id, entidadeId))
    .limit(1);

  if (resultado.length === 0) {
    return null;
  }

  return resultado[0].estadoAnalise as EstadoAnalise;
}

/**
 * Atualizar estado na DB - ÚNICA FORMA DE FAZER UPDATE DE ESTADO
 */
async function atualizarEstado(
  db: Awaited<ReturnType<typeof getDb>>,
  entidade: EntidadeOperacional,
  entidadeId: number,
  novoEstado: EstadoAnalise
): Promise<void> {
  if (!db) throw new Error("Database not connected");
  const tabela = obterTabela(entidade);

  await db
    .update(tabela)
    .set({ estadoAnalise: novoEstado, updatedAt: new Date() })
    .where(eq(tabela.id, entidadeId));
}

/**
 * Obter referência da tabela baseado no nome da entidade
 */
function obterTabela(entidade: EntidadeOperacional) {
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
  if (!tabela) {
    throw new Error(`Entidade desconhecida: ${entidade}`);
  }

  return tabela;
}

/**
 * Verificar se é possível fazer transição (sem executar)
 */
export function podeTransicionar(
  estadoAtual: EstadoAnalise,
  novoEstado: EstadoAnalise
): boolean {
  const validacao = validarTransicao(estadoAtual, novoEstado);
  return validacao.valido;
}


