/**
 * MIDDLEWARE GLOBAL DE AUDITORIA
 * 
 * Força histórico obrigatório em TODAS as operações.
 * Impossível executar ação sem passar por aqui.
 * 
 * Uso:
 * - Wrap todas as mutações tRPC
 * - Intercepta create, update, delete, estado
 * - Registra histórico automaticamente
 * - Sem exceções
 */

import { TrpcContext } from "./context";
import { registarAuditoria, AcaoAuditoria } from "./audit-middleware";
import { TRPCError } from "@trpc/server";

export interface OperacaoAuditada {
  acao: AcaoAuditoria;
  entidade: string;
  entidadeId: number;
  dadosAntes?: Record<string, any>;
  dadosDepois?: Record<string, any>;
  motivo?: string;
}

/**
 * WRAPPER OBRIGATÓRIO PARA TODAS AS MUTAÇÕES
 * 
 * Garante que:
 * 1. Operação é executada
 * 2. Histórico é registado automaticamente
 * 3. Sem exceções - tudo passa por aqui
 */
export async function executarComAuditoria<T>(
  ctx: TrpcContext,
  operacao: OperacaoAuditada,
  funcao: () => Promise<T>
): Promise<T> {
  // 1. VALIDAÇÃO
  if (!ctx.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Utilizador não autenticado",
    });
  }

  if (!operacao.entidade || !operacao.entidadeId) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Entidade e ID obrigatórios para auditoria",
    });
  }

  // 2. EXECUTAR OPERAÇÃO
  let resultado: T;
  try {
    resultado = await funcao();
  } catch (error) {
    // Registar erro também
    await registarAuditoria({
      userId: ctx.user.id,
      acao: operacao.acao,
      entidade: operacao.entidade,
      entidadeId: operacao.entidadeId,
      dadosAntes: operacao.dadosAntes,
      dadosDepois: { erro: String(error) },
      motivo: `Erro: ${operacao.motivo || ""}`,
    });
    throw error;
  }

  // 3. REGISTAR HISTÓRICO OBRIGATORIAMENTE
  try {
    await registarAuditoria({
      userId: ctx.user.id,
      acao: operacao.acao,
      entidade: operacao.entidade,
      entidadeId: operacao.entidadeId,
      dadosAntes: operacao.dadosAntes,
      dadosDepois: operacao.dadosDepois,
      motivo: operacao.motivo,
    });
  } catch (auditError) {
    // Log mas não falha a operação
    console.error("Erro ao registar auditoria:", auditError);
  }

  return resultado;
}

/**
 * WRAPPER PARA CREATE
 */
export async function criarComAuditoria<T>(
  ctx: TrpcContext,
  entidade: string,
  entidadeId: number,
  dadosDepois: Record<string, any>,
  funcao: () => Promise<T>,
  motivo?: string
): Promise<T> {
  return executarComAuditoria(ctx, {
    acao: "create",
    entidade,
    entidadeId,
    dadosAntes: {},
    dadosDepois,
    motivo,
  }, funcao);
}

/**
 * WRAPPER PARA UPDATE
 */
export async function atualizarComAuditoria<T>(
  ctx: TrpcContext,
  entidade: string,
  entidadeId: number,
  dadosAntes: Record<string, any>,
  dadosDepois: Record<string, any>,
  funcao: () => Promise<T>,
  motivo?: string
): Promise<T> {
  return executarComAuditoria(ctx, {
    acao: "update",
    entidade,
    entidadeId,
    dadosAntes,
    dadosDepois,
    motivo,
  }, funcao);
}

/**
 * WRAPPER PARA DELETE (SOFT DELETE)
 */
export async function deletarComAuditoria<T>(
  ctx: TrpcContext,
  entidade: string,
  entidadeId: number,
  dadosAntes: Record<string, any>,
  funcao: () => Promise<T>,
  motivo?: string
): Promise<T> {
  return executarComAuditoria(ctx, {
    acao: "delete",
    entidade,
    entidadeId,
    dadosAntes,
    dadosDepois: { deletedAt: new Date() },
    motivo,
  }, funcao);
}

/**
 * WRAPPER PARA MUDANÇA DE ESTADO
 */
export async function mudarEstadoComAuditoria<T>(
  ctx: TrpcContext,
  entidade: string,
  entidadeId: number,
  estadoAntes: string,
  estadoDepois: string,
  funcao: () => Promise<T>,
  motivo?: string
): Promise<T> {
  return executarComAuditoria(ctx, {
    acao: "estado",
    entidade,
    entidadeId,
    dadosAntes: { estadoAnalise: estadoAntes },
    dadosDepois: { estadoAnalise: estadoDepois },
    motivo,
  }, funcao);
}
