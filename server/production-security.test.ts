import { describe, it, expect } from "vitest";
import {
  validateStateTransition,
  requiresConfirmationForExecution,
  getValidTransitions,
  validateRequiredFields,
  validateExecutionConfirmation,
} from "./_core/stateManager";

describe("Production Security - State Manager", () => {
  describe("State Transitions", () => {
    it("deve permitir transição de pendente_externa para analisado_externamente", () => {
      const result = validateStateTransition(
        "pendente_externa",
        "analisado_externamente"
      );
      expect(result.valid).toBe(true);
      expect(result.requiresConfirmation).toBe(false);
    });

    it("deve permitir transição de analisado_externamente para executado", () => {
      const result = validateStateTransition(
        "analisado_externamente",
        "executado"
      );
      expect(result.valid).toBe(true);
      expect(result.requiresConfirmation).toBe(true);
    });

    it("deve bloquear transição direta de pendente_externa para executado", () => {
      const result = validateStateTransition("pendente_externa", "executado");
      expect(result.valid).toBe(false);
      expect(result.error).toContain("não é permitida");
    });

    it("deve bloquear transição para trás (executado para analisado_externamente)", () => {
      const result = validateStateTransition(
        "executado",
        "analisado_externamente"
      );
      expect(result.valid).toBe(false);
    });

    it("deve bloquear transição para o mesmo estado", () => {
      const result = validateStateTransition(
        "pendente_externa",
        "pendente_externa"
      );
      expect(result.valid).toBe(false);
      expect(result.error).toContain("não pode ser igual");
    });
  });

  describe("Execution Confirmation", () => {
    it("deve exigir confirmação para executado", () => {
      expect(requiresConfirmationForExecution("executado")).toBe(true);
    });

    it("não deve exigir confirmação para analisado_externamente", () => {
      expect(requiresConfirmationForExecution("analisado_externamente")).toBe(
        false
      );
    });

    it("deve bloquear execução sem confirmação explícita", () => {
      const result = validateExecutionConfirmation("executado", undefined);
      expect(result.valid).toBe(false);
      expect(result.error).toContain("confirmação explícita");
    });

    it("deve permitir execução com confirmação = true", () => {
      const result = validateExecutionConfirmation("executado", true);
      expect(result.valid).toBe(true);
    });

    it("deve bloquear execução com confirmação = false", () => {
      const result = validateExecutionConfirmation("executado", false);
      expect(result.valid).toBe(false);
    });
  });

  describe("Valid Transitions", () => {
    it("deve retornar transições válidas a partir de pendente_externa", () => {
      const transitions = getValidTransitions("pendente_externa");
      expect(transitions.length).toBeGreaterThan(0);
      expect(transitions[0].to).toBe("analisado_externamente");
    });

    it("deve retornar transições válidas a partir de analisado_externamente", () => {
      const transitions = getValidTransitions("analisado_externamente");
      expect(transitions.length).toBeGreaterThan(0);
      expect(transitions[0].to).toBe("executado");
    });

    it("não deve retornar transições a partir de executado", () => {
      const transitions = getValidTransitions("executado");
      expect(transitions.length).toBe(0);
    });
  });

  describe("Required Fields Validation", () => {
    it("deve rejeitar dados sem condomínioId", () => {
      const result = validateRequiredFields({
        descricao: "Teste",
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Condomínio é obrigatório");
    });

    it("deve rejeitar dados sem descrição e assunto", () => {
      const result = validateRequiredFields({
        condominioId: 1,
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Descrição ou assunto é obrigatório"
      );
    });

    it("deve aceitar dados com condomínioId e descrição", () => {
      const result = validateRequiredFields({
        condominioId: 1,
        descricao: "Teste",
      });
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it("deve aceitar dados com condomínioId e assunto", () => {
      const result = validateRequiredFields({
        condominioId: 1,
        assunto: "Teste",
      });
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });
  });

  describe("State Machine Integrity", () => {
    it("deve garantir que executado é o estado final", () => {
      const transitions = getValidTransitions("executado");
      expect(transitions.length).toBe(0);
    });

    it("deve garantir que não há bypass para executado", () => {
      // Tentar todas as transições inválidas para executado
      const invalidTransitions = [
        validateStateTransition("pendente_externa", "executado"),
        validateStateTransition("executado", "pendente_externa"),
        validateStateTransition("executado", "analisado_externamente"),
      ];

      invalidTransitions.forEach((result) => {
        expect(result.valid).toBe(false);
      });
    });

    it("deve garantir fluxo linear obrigatório", () => {
      // Começar em pendente_externa
      let state: "pendente_externa" | "analisado_externamente" | "executado" =
        "pendente_externa";

      // Transição 1: para analisado_externamente
      let result = validateStateTransition(state, "analisado_externamente");
      expect(result.valid).toBe(true);
      state = "analisado_externamente";

      // Transição 2: para executado (com confirmação)
      result = validateStateTransition(state, "executado");
      expect(result.valid).toBe(true);
      expect(result.requiresConfirmation).toBe(true);
      state = "executado";

      // Não deve haver mais transições
      const transitions = getValidTransitions(state);
      expect(transitions.length).toBe(0);
    });
  });
});
