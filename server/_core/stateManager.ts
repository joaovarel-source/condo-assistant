/**
 * State Manager - Máquina de estados rígida para produção
 * 
 * Fluxo obrigatório:
 * pendente_externa → analisado_externamente → executado
 * 
 * Regras:
 * - Transições inválidas são bloqueadas
 * - Execução requer confirmação explícita
 * - Histórico completo é mantido
 */

import { TRPCError } from "@trpc/server";

export type EstadoAnalise = "pendente_externa" | "analisado_externamente" | "executado";

export interface StateTransition {
  from: EstadoAnalise;
  to: EstadoAnalise;
  requiresConfirmation: boolean;
  description: string;
}

// Máquina de estados rígida - define transições válidas
const VALID_TRANSITIONS: StateTransition[] = [
  {
    from: "pendente_externa",
    to: "analisado_externamente",
    requiresConfirmation: false,
    description: "Marcar como analisado externamente",
  },
  {
    from: "analisado_externamente",
    to: "executado",
    requiresConfirmation: true, // Requer confirmação explícita
    description: "Executar ação (requer confirmação)",
  },
];

/**
 * Valida se uma transição de estado é permitida
 */
export function validateStateTransition(
  currentState: EstadoAnalise,
  newState: EstadoAnalise
): { valid: boolean; error?: string; requiresConfirmation?: boolean } {
  // Não permitir transição para o mesmo estado
  if (currentState === newState) {
    return { valid: false, error: "Estado não pode ser igual ao estado atual" };
  }

  // Procurar transição válida
  const transition = VALID_TRANSITIONS.find(
    (t) => t.from === currentState && t.to === newState
  );

  if (!transition) {
    return {
      valid: false,
      error: `Transição de '${currentState}' para '${newState}' não é permitida. Caminho válido: ${currentState} → analisado_externamente → executado`,
    };
  }

  return {
    valid: true,
    requiresConfirmation: transition.requiresConfirmation,
  };
}

/**
 * Bloqueia execução direta sem confirmação
 */
export function requiresConfirmationForExecution(
  newState: EstadoAnalise
): boolean {
  return newState === "executado";
}

/**
 * Obtém as transições válidas a partir de um estado
 */
export function getValidTransitions(
  currentState: EstadoAnalise
): StateTransition[] {
  return VALID_TRANSITIONS.filter((t) => t.from === currentState);
}

/**
 * Valida dados obrigatórios antes de criar/atualizar
 */
export function validateRequiredFields(data: {
  condominioId?: number;
  descricao?: string;
  assunto?: string;
  [key: string]: any;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.condominioId) {
    errors.push("Condomínio é obrigatório");
  }

  if (!data.descricao && !data.assunto) {
    errors.push("Descrição ou assunto é obrigatório");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Formata erro de transição de estado para o utilizador
 */
export function formatStateError(error: string): TRPCError {
  return new TRPCError({
    code: "BAD_REQUEST",
    message: error,
  });
}

/**
 * Valida confirmação de execução
 */
export function validateExecutionConfirmation(
  newState: EstadoAnalise,
  confirmacao?: boolean
): { valid: boolean; error?: string } {
  if (newState === "executado" && !confirmacao) {
    return {
      valid: false,
      error:
        "Execução requer confirmação explícita. Envie confirmacao: true para prosseguir.",
    };
  }

  return { valid: true };
}
