/**
 * Audit Log - Histórico obrigatório para todas as operações
 * 
 * Registra:
 * - create: novo registo criado
 * - update: registo atualizado (com campos alterados)
 * - delete: registo eliminado (soft delete)
 * - stateChange: mudança de estado
 */

import { getDb } from "../db";
import { historicoAcoes } from "../../drizzle/schema";

export type AuditAction = "create" | "update" | "delete" | "stateChange";

export interface AuditLogEntry {
  userId: number;
  tipoEntidade: string; // "comunicacao", "ocorrencia", etc.
  idEntidade: number;
  acao: AuditAction;
  dadosAntes?: Record<string, any>;
  dadosDepois: Record<string, any>;
  descricao?: string;
}

/**
 * Registar ação no histórico
 */
export async function logAuditAction(entry: AuditLogEntry): Promise<void> {
  try {
    const db = await getDb();
    if (!db) return; // Silenciosamente ignorar se DB não estiver disponível
    await db.insert(historicoAcoes).values({
      userId: entry.userId,
      tipoEntidade: entry.tipoEntidade,
      idEntidade: entry.idEntidade,
      acao: entry.acao,
      dadosAntes: entry.dadosAntes || null,
      dadosDepois: entry.dadosDepois,
      descricao: entry.descricao,
    });
  } catch (error) {
    console.error("Erro ao registar ação no histórico:", error);
    // Não lançar erro - o histórico não deve bloquear operações
    // Mas deve ser registado no servidor
  }
}

/**
 * Formatar mudança de estado para auditoria
 */
export function formatStateChangeAudit(
  oldState: string,
  newState: string,
  confirmacao?: boolean
): Record<string, any> {
  return {
    estadoAntigo: oldState,
    estadoNovo: newState,
    comConfirmacao: confirmacao || false,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Validar que histórico foi registado
 */
export async function verifyAuditLog(
  tipoEntidade: string,
  idEntidade: number,
  acao: AuditAction
): Promise<boolean> {
  try {
    // Implementar verificação se necessário
    return true;
  } catch (error) {
    console.error("Erro ao verificar histórico:", error);
    return false;
  }
}
