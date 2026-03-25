/**
 * Máquina de Estados Rigorosa para Produção
 * Estados permitidos: pendente_externa, analisado_externamente, executado
 * Transições permitidas: pendente_externa → analisado_externamente → executado
 * Sem regressão, sem saltos, sem exceções.
 */

export type EstadoAnalise = "pendente_externa" | "analisado_externamente" | "executado";

export const ESTADOS_VALIDOS: EstadoAnalise[] = [
  "pendente_externa",
  "analisado_externamente",
  "executado",
];

/**
 * Transições permitidas (máquina de estados)
 */
const TRANSICOES_PERMITIDAS: Record<EstadoAnalise, EstadoAnalise[]> = {
  pendente_externa: ["analisado_externamente"],
  analisado_externamente: ["executado"],
  executado: [], // Estado final, sem transições
};

/**
 * Validar se uma transição é permitida
 */
export function validarTransicao(
  estadoAtual: EstadoAnalise,
  novoEstado: EstadoAnalise
): { valido: boolean; erro?: string } {
  // Validar se os estados são válidos
  if (!ESTADOS_VALIDOS.includes(estadoAtual)) {
    return { valido: false, erro: `Estado atual inválido: ${estadoAtual}` };
  }

  if (!ESTADOS_VALIDOS.includes(novoEstado)) {
    return { valido: false, erro: `Novo estado inválido: ${novoEstado}` };
  }

  // Validar se é a mesma transição (sem mudança)
  if (estadoAtual === novoEstado) {
    return { valido: false, erro: `Estado já é ${estadoAtual}` };
  }

  // Validar se a transição é permitida
  const transicoesPermitidas = TRANSICOES_PERMITIDAS[estadoAtual];
  if (!transicoesPermitidas.includes(novoEstado)) {
    return {
      valido: false,
      erro: `Transição não permitida: ${estadoAtual} → ${novoEstado}. Permitidas: ${transicoesPermitidas.join(", ")}`,
    };
  }

  return { valido: true };
}

/**
 * Obter próximos estados permitidos
 */
export function obterProximosEstados(estadoAtual: EstadoAnalise): EstadoAnalise[] {
  return TRANSICOES_PERMITIDAS[estadoAtual] || [];
}

/**
 * Validar se um estado é final
 */
export function ehEstadoFinal(estado: EstadoAnalise): boolean {
  return TRANSICOES_PERMITIDAS[estado].length === 0;
}
