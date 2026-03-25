/**
 * Router de Transição de Estado
 * Máquina de estados rigorosa para todas as entidades operacionais
 */

import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { validarTransicao } from "../_core/state-machine";
import { registarAuditoria } from "../_core/audit-middleware";
import { transicaoEstadoSchema } from "../_core/validation-schemas";
import {
  getComunicacoesByUserId,
  updateComunicacao,
  getOcorrenciasByUserId,
  updateOcorrencia,
  getTarefasByUserId,
  updateTarefa,
  getPropostasDecisaoByUserId,
  updatePropostaDecisao,
} from "../db";

export const estadoRouter = router({
  /**
   * Transição de estado para comunicações
   */
  comunicacaoTransicionar: protectedProcedure
    .input(transicaoEstadoSchema)
    .mutation(async ({ input, ctx }) => {
      // Validar transição
      const validacao = validarTransicao("pendente_externa", input.novoEstado);
      if (!validacao.valido) {
        throw new Error(validacao.erro);
      }

      // Obter comunicação
      const comunicacoes = await getComunicacoesByUserId(ctx.user.id, 1000, 0);
      const comunicacao = comunicacoes.find(c => c.id === input.id);

      if (!comunicacao) {
        throw new Error("Comunicação não encontrada");
      }

      // Validar transição atual
      const validacaoAtual = validarTransicao(
        comunicacao.estadoAnalise as any,
        input.novoEstado
      );
      if (!validacaoAtual.valido) {
        throw new Error(validacaoAtual.erro);
      }

      // Atualizar
      await updateComunicacao(input.id, ctx.user.id, {
        estadoAnalise: input.novoEstado,
      });

      // Registar auditoria
      await registarAuditoria({
        userId: ctx.user.id,
        acao: "estado",
        entidade: "comunicacoes",
        entidadeId: input.id,
        dadosAntes: { estadoAnalise: comunicacao.estadoAnalise },
        dadosDepois: { estadoAnalise: input.novoEstado },
        motivo: input.motivo,
      });

      return { sucesso: true, novoEstado: input.novoEstado };
    }),

  /**
   * Transição de estado para ocorrências
   */
  ocorrenciaTransicionar: protectedProcedure
    .input(transicaoEstadoSchema)
    .mutation(async ({ input, ctx }) => {
      const validacao = validarTransicao("pendente_externa", input.novoEstado);
      if (!validacao.valido) {
        throw new Error(validacao.erro);
      }

      const ocorrencias = await getOcorrenciasByUserId(ctx.user.id, 1000, 0);
      const ocorrencia = ocorrencias.find(o => o.id === input.id);

      if (!ocorrencia) {
        throw new Error("Ocorrência não encontrada");
      }

      const validacaoAtual = validarTransicao(
        ocorrencia.estadoAnalise as any,
        input.novoEstado
      );
      if (!validacaoAtual.valido) {
        throw new Error(validacaoAtual.erro);
      }

      await updateOcorrencia(input.id, ctx.user.id, {
        estadoAnalise: input.novoEstado,
      });

      await registarAuditoria({
        userId: ctx.user.id,
        acao: "estado",
        entidade: "ocorrencias",
        entidadeId: input.id,
        dadosAntes: { estadoAnalise: ocorrencia.estadoAnalise },
        dadosDepois: { estadoAnalise: input.novoEstado },
        motivo: input.motivo,
      });

      return { sucesso: true, novoEstado: input.novoEstado };
    }),

  /**
   * Transição de estado para tarefas
   */
  tarefaTransicionar: protectedProcedure
    .input(transicaoEstadoSchema)
    .mutation(async ({ input, ctx }) => {
      const validacao = validarTransicao("pendente_externa", input.novoEstado);
      if (!validacao.valido) {
        throw new Error(validacao.erro);
      }

      const tarefas = await getTarefasByUserId(ctx.user.id, 1000, 0);
      const tarefa = tarefas.find(t => t.id === input.id);

      if (!tarefa) {
        throw new Error("Tarefa não encontrada");
      }

      const validacaoAtual = validarTransicao(
        tarefa.estadoAnalise as any,
        input.novoEstado
      );
      if (!validacaoAtual.valido) {
        throw new Error(validacaoAtual.erro);
      }

      await updateTarefa(input.id, ctx.user.id, {
        estadoAnalise: input.novoEstado,
      });

      await registarAuditoria({
        userId: ctx.user.id,
        acao: "estado",
        entidade: "tarefas",
        entidadeId: input.id,
        dadosAntes: { estadoAnalise: tarefa.estadoAnalise },
        dadosDepois: { estadoAnalise: input.novoEstado },
        motivo: input.motivo,
      });

      return { sucesso: true, novoEstado: input.novoEstado };
    }),

  /**
   * Transição de estado para propostas de decisão
   */
  propostaTransicionar: protectedProcedure
    .input(transicaoEstadoSchema)
    .mutation(async ({ input, ctx }) => {
      const validacao = validarTransicao("pendente_externa", input.novoEstado);
      if (!validacao.valido) {
        throw new Error(validacao.erro);
      }

      const propostas = await getPropostasDecisaoByUserId(ctx.user.id, 1000, 0);
      const proposta = propostas.find(p => p.id === input.id);

      if (!proposta) {
        throw new Error("Proposta não encontrada");
      }

      const validacaoAtual = validarTransicao(
        proposta.estadoAnalise as any,
        input.novoEstado
      );
      if (!validacaoAtual.valido) {
        throw new Error(validacaoAtual.erro);
      }

      await updatePropostaDecisao(input.id, ctx.user.id, {
        estadoAnalise: input.novoEstado,
      });

      await registarAuditoria({
        userId: ctx.user.id,
        acao: "estado",
        entidade: "propostas_decisao",
        entidadeId: input.id,
        dadosAntes: { estadoAnalise: proposta.estadoAnalise },
        dadosDepois: { estadoAnalise: input.novoEstado },
        motivo: input.motivo,
      });

      return { sucesso: true, novoEstado: input.novoEstado };
    }),
});
