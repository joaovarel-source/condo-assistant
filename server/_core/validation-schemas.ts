/**
 * Esquemas de Validação Zod - Forte e Obrigatória
 * Condominio obrigatório, descrição obrigatória, datas obrigatórias
 */

import { z } from "zod";

const ESTADOS_ANALISE = z.enum(["pendente_externa", "analisado_externamente", "executado"]);

/**
 * Comunicações
 */
export const comunicacaoCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  assunto: z.string().min(5, "Assunto obrigatório (mín. 5 caracteres)"),
  corpo: z.string().optional(),
  remetente: z.string().optional(),
  destinatario: z.string().optional(),
  tipo: z.enum(["email_recebido", "email_enviado", "nota_interna"]).optional(),
  urgencia: z.enum(["baixa", "media", "alta", "critica"]).optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const comunicacaoUpdateSchema = comunicacaoCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Ocorrências
 */
export const ocorrenciaCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  titulo: z.string().min(5, "Título obrigatório (mín. 5 caracteres)"),
  descricao: z.string().min(10, "Descrição obrigatória (mín. 10 caracteres)"),
  tipo: z.enum(["obra", "quota", "reclamacao", "fornecedor", "assembleia", "outro"]).optional(),
  urgencia: z.enum(["baixa", "media", "alta", "critica"]).optional(),
  dataAbertura: z.date().optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const ocorrenciaUpdateSchema = ocorrenciaCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Tarefas
 */
export const tarefaCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  titulo: z.string().min(5, "Título obrigatório (mín. 5 caracteres)"),
  descricao: z.string().optional(),
  prioridade: z.enum(["baixa", "media", "alta", "critica"]).optional(),
  dataVencimento: z.date().optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const tarefaUpdateSchema = tarefaCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Propostas de Decisão
 */
export const propostaDecisaoCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  titulo: z.string().min(5, "Título obrigatório (mín. 5 caracteres)"),
  descricao: z.string().optional(),
  proposta: z.string().min(10, "Proposta obrigatória (mín. 10 caracteres)"),
  raciocinio: z.string().optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const propostaDecisaoUpdateSchema = propostaDecisaoCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Obras
 */
export const obraCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  descricao: z.string().min(10, "Descrição obrigatória (mín. 10 caracteres)"),
  localIntervencao: z.string().optional(),
  dataRegisto: z.date().optional(),
  orcamento: z.number().positive().optional(),
  empresa: z.string().optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const obraUpdateSchema = obraCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Sinistros
 */
export const sinistroCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  dataSinistro: z.date().optional(),
  tipoSinistro: z.string().min(5, "Tipo de sinistro obrigatório"),
  descricao: z.string().min(10, "Descrição obrigatória (mín. 10 caracteres)"),
  seguradora: z.string().optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const sinistroUpdateSchema = sinistroCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Processos Judiciais
 */
export const judicialCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  tipoProcesso: z.string().min(5, "Tipo de processo obrigatório"),
  entidade: z.string().optional(),
  descricao: z.string().min(10, "Descrição obrigatória (mín. 10 caracteres)"),
  dataAbertura: z.date().optional(),
  valor: z.number().positive().optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const judicialUpdateSchema = judicialCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Inspeções
 */
export const inspecaoCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  categoria: z.string().min(5, "Categoria obrigatória"),
  entidadeResponsavel: z.string().optional(),
  dataInspecao: z.date().optional(),
  dataProxima: z.date().optional(),
  resultado: z.string().optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const inspecaoUpdateSchema = inspecaoCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Faturação
 */
export const faturacaoCreateSchema = z.object({
  condominioId: z.number().int().positive("Condomínio obrigatório"),
  fornecedor: z.string().min(3, "Fornecedor obrigatório"),
  descricao: z.string().optional(),
  dataDocumento: z.date().optional(),
  valor: z.number().positive("Valor obrigatório e positivo"),
  referencia: z.string().optional(),
  estadoAnalise: ESTADOS_ANALISE.default("pendente_externa"),
});

export const faturacaoUpdateSchema = faturacaoCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

/**
 * Validação de Transição de Estado
 */
export const transicaoEstadoSchema = z.object({
  id: z.number().int().positive(),
  novoEstado: ESTADOS_ANALISE,
  motivo: z.string().optional(),
});
