import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: "sample-user",
    email: "sample@example.com",
    name: "Sample User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("importacao router", () => {
  describe("analisarTexto", () => {
    it("rejects unauthenticated requests", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.importacao.analisarTexto({
          texto: "Prezado administrador, existe uma infiltracao no teto da minha fracao.",
        })
      ).rejects.toThrow();
    });

    it("rejects text shorter than 10 characters", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.importacao.analisarTexto({ texto: "curto" })
      ).rejects.toThrow();
    });

    it("accepts valid text input and returns analysis", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.importacao.analisarTexto({
        texto: "Prezado Administrador, venho por este meio informar que existe uma infiltracao no teto da minha fracao (3o Esq). A situacao tem vindo a piorar e ja afeta a parede do quarto. Solicito que seja feita uma inspecao urgente ao telhado. Cumprimentos, Joao Silva, Fracao C.",
      });

      expect(result).toBeDefined();
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.analise).toBeDefined();
        const a = result.analise as any;
        expect(a.assunto).toBeDefined();
        expect(typeof a.assunto).toBe("string");
        expect(a.urgencia).toBeDefined();
        expect(["baixa", "media", "alta", "critica"]).toContain(a.urgencia);
        expect(a.resumo).toBeDefined();
        expect(typeof a.resumo).toBe("string");
        expect(Array.isArray(a.acoes_sugeridas)).toBe(true);
        expect(Array.isArray(a.palavras_chave)).toBe(true);
      }
    }, 30000);

    it("accepts optional condominioId", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.importacao.analisarTexto({
        texto: "Informamos que a proxima assembleia de condominios sera no dia 15 de abril as 19h na sala de reunioes do edificio. Ordem de trabalhos: aprovacao de contas, orcamento anual e obras no elevador.",
        condominioId: 1,
      });

      expect(result).toBeDefined();
      expect(result.success).toBe(true);
    }, 30000);
  });

  describe("guardar", () => {
    it("rejects unauthenticated requests", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.importacao.guardar({
          assunto: "Teste de comunicacao",
        })
      ).rejects.toThrow();
    });

    it("rejects empty assunto", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.importacao.guardar({ assunto: "" })
      ).rejects.toThrow();
    });

    it("saves a communication with minimal data", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.importacao.guardar({
        assunto: "Teste de importacao manual",
      });

      expect(result).toBeDefined();
    });

    it("saves a communication with full data", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.importacao.guardar({
        assunto: "Infiltracao no teto - Fracao C",
        corpo: "Texto completo do email sobre infiltracao...",
        remetente: "joao.silva@email.com",
        destinatario: "admin@condominio.pt",
        tipo: "email_recebido",
        urgencia: "alta",
      });

      expect(result).toBeDefined();
    });

    it("accepts valid tipo enum values", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      for (const tipo of ["email_recebido", "email_enviado", "nota_interna"] as const) {
        const result = await caller.importacao.guardar({
          assunto: `Teste tipo: ${tipo}`,
          tipo,
        });
        expect(result).toBeDefined();
      }
    });

    it("accepts valid urgencia enum values", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      for (const urgencia of ["baixa", "media", "alta", "critica"] as const) {
        const result = await caller.importacao.guardar({
          assunto: `Teste urgencia: ${urgencia}`,
          urgencia,
        });
        expect(result).toBeDefined();
      }
    });
  });

  describe("analisarFicheiro", () => {
    it("rejects unauthenticated requests", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.importacao.analisarFicheiro({
          fileName: "test.pdf",
          fileUrl: "https://example.com/test.pdf",
          mimeType: "application/pdf",
        })
      ).rejects.toThrow();
    });

    it("accepts valid file input parameters", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // This will try to call LLM with a fake URL - should return error gracefully
      const result = await caller.importacao.analisarFicheiro({
        fileName: "documento.pdf",
        fileUrl: "https://example.com/fake-document.pdf",
        mimeType: "application/pdf",
      });

      expect(result).toBeDefined();
      // May succeed or fail depending on LLM, but should not throw
      expect(typeof result.success).toBe("boolean");
    }, 30000);
  });
});

describe("db-oauth module", () => {
  it("exports getOAuthToken function", async () => {
    const { getOAuthToken } = await import("./db-oauth");
    expect(typeof getOAuthToken).toBe("function");
  });

  it("exports upsertOAuthToken function", async () => {
    const { upsertOAuthToken } = await import("./db-oauth");
    expect(typeof upsertOAuthToken).toBe("function");
  });

  it("exports isTokenExpired function", async () => {
    const { isTokenExpired } = await import("./db-oauth");
    expect(typeof isTokenExpired).toBe("function");
  });

  it("isTokenExpired returns false for future dates", async () => {
    const { isTokenExpired } = await import("./db-oauth");
    const futureToken = {
      id: 1,
      userId: 1,
      provider: "gmail",
      accessToken: "test",
      refreshToken: null,
      expiresAt: new Date(Date.now() + 3600000),
      scope: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    expect(isTokenExpired(futureToken)).toBe(false);
  });

  it("isTokenExpired returns true for past dates", async () => {
    const { isTokenExpired } = await import("./db-oauth");
    const expiredToken = {
      id: 1,
      userId: 1,
      provider: "gmail",
      accessToken: "test",
      refreshToken: null,
      expiresAt: new Date(Date.now() - 3600000),
      scope: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    expect(isTokenExpired(expiredToken)).toBe(true);
  });

  it("isTokenExpired returns false when expiresAt is null", async () => {
    const { isTokenExpired } = await import("./db-oauth");
    const noExpiryToken = {
      id: 1,
      userId: 1,
      provider: "gmail",
      accessToken: "test",
      refreshToken: null,
      expiresAt: null,
      scope: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    expect(isTokenExpired(noExpiryToken)).toBe(false);
  });
});
