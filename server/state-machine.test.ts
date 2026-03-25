/**
 * Testes para Máquina de Estados
 * Validação de transições, bloqueio de regressão, auditoria
 */

import { describe, it, expect } from "vitest";
import {
  validarTransicao,
  obterProximosEstados,
  ehEstadoFinal,
  ESTADOS_VALIDOS,
} from "./_core/state-machine";

describe("State Machine - Máquina de Estados Rigorosa", () => {
  describe("validarTransicao", () => {
    it("deve permitir transição pendente_externa -> analisado_externamente", () => {
      const resultado = validarTransicao("pendente_externa", "analisado_externamente");
      expect(resultado.valido).toBe(true);
      expect(resultado.erro).toBeUndefined();
    });

    it("deve permitir transição analisado_externamente -> executado", () => {
      const resultado = validarTransicao("analisado_externamente", "executado");
      expect(resultado.valido).toBe(true);
      expect(resultado.erro).toBeUndefined();
    });

    it("deve bloquear transição pendente_externa -> executado (salto direto)", () => {
      const resultado = validarTransicao("pendente_externa", "executado");
      expect(resultado.valido).toBe(false);
      expect(resultado.erro).toContain("não permitida");
    });

    it("deve bloquear regressão analisado_externamente -> pendente_externa", () => {
      const resultado = validarTransicao("analisado_externamente", "pendente_externa");
      expect(resultado.valido).toBe(false);
      expect(resultado.erro).toContain("não permitida");
    });

    it("deve bloquear regressão executado -> analisado_externamente", () => {
      const resultado = validarTransicao("executado", "analisado_externamente");
      expect(resultado.valido).toBe(false);
      expect(resultado.erro).toContain("não permitida");
    });

    it("deve bloquear transição para o mesmo estado", () => {
      const resultado = validarTransicao("pendente_externa", "pendente_externa");
      expect(resultado.valido).toBe(false);
      expect(resultado.erro).toContain("já é");
    });

    it("deve bloquear estado inválido como origem", () => {
      const resultado = validarTransicao("invalido" as any, "executado");
      expect(resultado.valido).toBe(false);
      expect(resultado.erro).toContain("inválido");
    });

    it("deve bloquear estado inválido como destino", () => {
      const resultado = validarTransicao("pendente_externa", "invalido" as any);
      expect(resultado.valido).toBe(false);
      expect(resultado.erro).toContain("inválido");
    });
  });

  describe("obterProximosEstados", () => {
    it("deve retornar [analisado_externamente] para pendente_externa", () => {
      const proximos = obterProximosEstados("pendente_externa");
      expect(proximos).toEqual(["analisado_externamente"]);
    });

    it("deve retornar [executado] para analisado_externamente", () => {
      const proximos = obterProximosEstados("analisado_externamente");
      expect(proximos).toEqual(["executado"]);
    });

    it("deve retornar [] para executado (estado final)", () => {
      const proximos = obterProximosEstados("executado");
      expect(proximos).toEqual([]);
    });
  });

  describe("ehEstadoFinal", () => {
    it("deve retornar false para pendente_externa", () => {
      expect(ehEstadoFinal("pendente_externa")).toBe(false);
    });

    it("deve retornar false para analisado_externamente", () => {
      expect(ehEstadoFinal("analisado_externamente")).toBe(false);
    });

    it("deve retornar true para executado", () => {
      expect(ehEstadoFinal("executado")).toBe(true);
    });
  });

  describe("ESTADOS_VALIDOS", () => {
    it("deve conter exatamente 3 estados", () => {
      expect(ESTADOS_VALIDOS).toHaveLength(3);
    });

    it("deve conter pendente_externa, analisado_externamente, executado", () => {
      expect(ESTADOS_VALIDOS).toContain("pendente_externa");
      expect(ESTADOS_VALIDOS).toContain("analisado_externamente");
      expect(ESTADOS_VALIDOS).toContain("executado");
    });
  });

  describe("Fluxo Completo", () => {
    it("deve permitir fluxo completo: pendente -> analisado -> executado", () => {
      let estado: any = "pendente_externa";

      // Primeira transição
      let resultado = validarTransicao(estado, "analisado_externamente");
      expect(resultado.valido).toBe(true);
      estado = "analisado_externamente";

      // Segunda transição
      resultado = validarTransicao(estado, "executado");
      expect(resultado.valido).toBe(true);
      estado = "executado";

      // Verificar que é estado final
      expect(ehEstadoFinal(estado)).toBe(true);
      expect(obterProximosEstados(estado)).toHaveLength(0);
    });

    it("deve bloquear qualquer transição após executado", () => {
      const resultado = validarTransicao("executado", "pendente_externa");
      expect(resultado.valido).toBe(false);
    });
  });
});
