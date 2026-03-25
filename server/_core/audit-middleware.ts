/**
 * Middleware de Auditoria - Registar todas as mudanças
 * Sem exceções: create, update, delete, mudança de estado
 */

import { createHistoricoAcao } from "../db";

export type AcaoAuditoria = "create" | "update" | "delete" | "estado";

export interface DadosAuditoria {
  userId: number;
  acao: AcaoAuditoria;
  entidade: string;
  entidadeId: number;
  dadosAntes?: Record<string, any>;
  dadosDepois?: Record<string, any>;
  motivo?: string;
}

/**
 * Registar ação no histórico
 */
export async function registarAuditoria(dados: DadosAuditoria): Promise<void> {
  try {
    await createHistoricoAcao({
      userId: dados.userId,
      acao: dados.acao,
      tipoEntidade: dados.entidade,
      idEntidade: dados.entidadeId,
      dadosAntes: dados.dadosAntes,
      dadosDepois: dados.dadosDepois,
      descricao: dados.motivo,
    });
  } catch (error) {
    // Log mas não falha a operação
    console.error("Erro ao registar auditoria:", error);
    // Em produção, enviar para sistema de logging centralizado
  }
}

/**
 * Comparar dados antes e depois (para detectar mudanças)
 */
export function detectarMudancas(
  dadosAntes: Record<string, any>,
  dadosDepois: Record<string, any>
): Record<string, { antes: any; depois: any }> {
  const mudancas: Record<string, { antes: any; depois: any }> = {};

  // Verificar campos que mudaram
  for (const chave of Object.keys(dadosDepois)) {
    if (dadosAntes[chave] !== dadosDepois[chave]) {
      mudancas[chave] = {
        antes: dadosAntes[chave],
        depois: dadosDepois[chave],
      };
    }
  }

  // Verificar campos que foram removidos
  for (const chave of Object.keys(dadosAntes)) {
    if (!(chave in dadosDepois)) {
      mudancas[chave] = {
        antes: dadosAntes[chave],
        depois: null,
      };
    }
  }

  return mudancas;
}

/**
 * Extrair apenas campos relevantes para auditoria
 */
export function extrairCamposRelevantes(
  dados: Record<string, any>,
  camposExcluir: string[] = ["createdAt", "updatedAt", "deletedAt"]
): Record<string, any> {
  const resultado: Record<string, any> = {};

  for (const [chave, valor] of Object.entries(dados)) {
    if (!camposExcluir.includes(chave)) {
      resultado[chave] = valor;
    }
  }

  return resultado;
}
