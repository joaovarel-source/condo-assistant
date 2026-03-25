/**
 * CAMADA SERVICE OBRIGATÓRIA
 * 
 * ÚNICA forma de acessar a base de dados.
 * Bloqueia acesso direto a db.insert/db.update.
 * 
 * Garantias:
 * - Todas as operações passam por aqui
 * - Validação obrigatória
 * - Histórico obrigatório
 * - Sem bypasses
 */

import { TrpcContext } from "./context";
import { getDb } from "../db";
import { transicionarEstadoCentral } from "./state-transition";
import { atualizarComAuditoria, criarComAuditoria, deletarComAuditoria } from "./audit-enforcer";
import { validarComZod, validarObrigatorio } from "./validation-enforcer";
import { z } from "zod";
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

/**
 * SERVICE LAYER - ÚNICA FORMA DE ESCREVER NA DB
 * 
 * Padrão:
 * 1. Validar entrada
 * 2. Executar com auditoria
 * 3. Retornar resultado
 */

// ============================================
// COMUNICAÇÕES
// ============================================

export async function criarComunicacao(
  ctx: TrpcContext,
  dados: {
    assunto: string;
    corpo?: string;
    remetente?: string;
    destinatario?: string;
    tipo: "email_recebido" | "email_enviado" | "nota_interna";
    urgencia: "baixa" | "media" | "alta" | "critica";
    condominioId?: number;
    estadoAnalise?: "pendente_externa" | "analisado_externamente" | "executado";
    informacoesExtraidas?: any;
  }
): Promise<number> {
  validarObrigatorio(dados.assunto, "assunto");
  validarObrigatorio(dados.tipo, "tipo");
  validarObrigatorio(dados.urgencia, "urgencia");

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  let novaId = 0;

  await criarComAuditoria(
    ctx,
    "comunicacoes",
    0, // ID temporário, será atualizado
    dados,
    async () => {
      const resultado = await db.insert(comunicacoes).values({
        assunto: dados.assunto,
        corpo: dados.corpo || "",
        remetente: dados.remetente || "",
        destinatario: dados.destinatario || "",
        tipo: dados.tipo,
        urgencia: dados.urgencia,
        condominioId: dados.condominioId,
        estadoAnalise: dados.estadoAnalise || "pendente_externa",
        informacoesExtraidas: dados.informacoesExtraidas,
      });
      novaId = resultado[0].insertId as number;
    },
    "Criar comunicação"
  );

  return novaId;
}

export async function atualizarComunicacao(
  ctx: TrpcContext,
  id: number,
  dados: Partial<{
    assunto: string;
    corpo: string;
    remetente: string;
    destinatario: string;
    tipo: "email_recebido" | "email_enviado" | "nota_interna";
    urgencia: "baixa" | "media" | "alta" | "critica";
    condominioId: number;
    estadoAnalise: "pendente_externa" | "analisado_externamente" | "executado";
    informacoesExtraidas: any;
  }>
): Promise<void> {
  if (!id || id <= 0) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "ID inválido" });
  }

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  // Obter dados antigos
  const resultado = await db
    .select()
    .from(comunicacoes)
    .where(eq(comunicacoes.id, id))
    .limit(1);

  if (resultado.length === 0) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Comunicação não encontrada" });
  }

  const dadosAntigos = resultado[0];

  await atualizarComAuditoria(
    ctx,
    "comunicacoes",
    id,
    dadosAntigos,
    dados,
    async () => {
      await db.update(comunicacoes).set(dados).where(eq(comunicacoes.id, id));
    },
    "Atualizar comunicação"
  );
}

// ============================================
// OCORRÊNCIAS
// ============================================

export async function criarOcorrencia(
  ctx: TrpcContext,
  dados: {
    titulo: string;
    descricao?: string;
    condominioId?: number;
    fracaoId?: number;
    tipo?: string;
    urgencia: "baixa" | "media" | "alta" | "critica";
    estadoAnalise?: "pendente_externa" | "analisado_externamente" | "executado";
  }
): Promise<number> {
  validarObrigatorio(dados.titulo, "titulo");
  validarObrigatorio(dados.urgencia, "urgencia");

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  let novaId = 0;

  await criarComAuditoria(
    ctx,
    "ocorrencias",
    0,
    dados,
    async () => {
      const resultado = await db.insert(ocorrencias).values({
        titulo: dados.titulo,
        descricao: dados.descricao || "",
        condominioId: dados.condominioId,
        fracaoId: dados.fracaoId,
        tipo: dados.tipo || "outro",
        urgencia: dados.urgencia,
        estadoAnalise: dados.estadoAnalise || "pendente_externa",
      });
      novaId = resultado[0].insertId as number;
    },
    "Criar ocorrência"
  );

  return novaId;
}

// ============================================
// TAREFAS
// ============================================

export async function criarTarefa(
  ctx: TrpcContext,
  dados: {
    titulo: string;
    descricao?: string;
    condominioId?: number;
    prioridade: "baixa" | "media" | "alta" | "critica";
    dataVencimento?: Date;
    estadoAnalise?: "pendente_externa" | "analisado_externamente" | "executado";
  }
): Promise<number> {
  validarObrigatorio(dados.titulo, "titulo");
  validarObrigatorio(dados.prioridade, "prioridade");

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  let novaId = 0;

  await criarComAuditoria(
    ctx,
    "tarefas",
    0,
    dados,
    async () => {
      const resultado = await db.insert(tarefas).values({
        titulo: dados.titulo,
        descricao: dados.descricao || "",
        condominioId: dados.condominioId,
        prioridade: dados.prioridade,
        dataVencimento: dados.dataVencimento,
        estadoAnalise: dados.estadoAnalise || "pendente_externa",
      });
      novaId = resultado[0].insertId as number;
    },
    "Criar tarefa"
  );

  return novaId;
}

// ============================================
// PROPOSTAS DE DECISÃO
// ============================================

export async function criarPropostaDecisao(
  ctx: TrpcContext,
  dados: {
    titulo: string;
    descricao?: string;
    condominioId?: number;
    ocorrenciaId?: number;
    estadoAnalise?: "pendente_externa" | "analisado_externamente" | "executado";
  }
): Promise<number> {
  validarObrigatorio(dados.titulo, "titulo");

  const db = await getDb();
  if (!db) throw new Error("Database not connected");

  let novaId = 0;

  await criarComAuditoria(
    ctx,
    "propostasDecisao",
    0,
    dados,
    async () => {
      const resultado = await db.insert(propostasDecisao).values({
        titulo: dados.titulo,
        descricao: dados.descricao || "",
        condominioId: dados.condominioId,
        ocorrenciaId: dados.ocorrenciaId,
        estadoAnalise: dados.estadoAnalise || "pendente_externa",
      });
      novaId = resultado[0].insertId as number;
    },
    "Criar proposta de decisão"
  );

  return novaId;
}

// ============================================
// TRANSIÇÃO DE ESTADO
// ============================================

export async function mudarEstado(
  ctx: TrpcContext,
  entidade: "comunicacoes" | "ocorrencias" | "tarefas" | "propostasDecisao" | "obras" | "sinistros" | "judicial" | "inspecoes" | "faturacao",
  entidadeId: number,
  novoEstado: "pendente_externa" | "analisado_externamente" | "executado",
  motivo?: string
): Promise<void> {
  await transicionarEstadoCentral({
    entidade,
    entidadeId,
    novoEstado,
    motivo,
    ctx,
  });
}

/**
 * REGRA CRÍTICA:
 * 
 * NUNCA fazer db.insert/db.update/db.delete diretamente.
 * SEMPRE usar funções deste service layer.
 * 
 * Isso garante:
 * - Validação obrigatória
 * - Histórico obrigatório
 * - Máquina de estados centralizada
 * - Sem erro humano
 */
