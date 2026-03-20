import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    email: "sample@example.com",
    name: "Sample User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

describe("Settings Router", () => {
  it("should have getImproxyCredentials procedure", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    // Should return hasCredentials: false when no credentials are saved
    const result = await caller.settings.getImproxyCredentials();
    expect(result).toHaveProperty("hasCredentials");
    expect(result).toHaveProperty("email");
    expect(typeof result.hasCredentials).toBe("boolean");
  });

  it("should have saveImproxyCredentials procedure", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    // Should save credentials successfully
    const result = await caller.settings.saveImproxyCredentials({
      email: "test@example.com",
      password: "testpassword",
    });
    expect(result).toEqual({ success: true });
  });

  it("should have get setting procedure", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.settings.get({ key: "nonexistent_key" });
    expect(result).toBeNull();
  });

  it("should set and get a setting", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    // Set a value
    const setResult = await caller.settings.set({
      key: "test_key",
      value: "test_value",
      encrypted: false,
    });
    expect(setResult).toEqual({ success: true });

    // Get the value
    const getResult = await caller.settings.get({ key: "test_key" });
    expect(getResult).not.toBeNull();
    expect(getResult?.value).toBe("test_value");
  });

  it("should delete a setting", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.settings.delete({ key: "test_key" });
    expect(result).toEqual({ success: true });
  });
});

describe("Sync Log Router", () => {
  it("should list sync logs", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.syncLog.list({ provider: "improxy", limit: 5 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("should get last sync", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.syncLog.lastSync({ provider: "improxy" });
    // Could be null if no syncs have been done
    expect(result === null || result === undefined || typeof result === "object").toBe(true);
  });
});

describe("Improxy Data Router", () => {
  it("should list cached condominios", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.improxyData.condominios();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should list cached ocorrencias", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.improxyData.ocorrencias();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Cruzamento Router", () => {
  it("should have analisar procedure and return early with no data", async () => {
    // Use a user ID that has no data to ensure fast return
    const user: AuthenticatedUser = {
      id: 88888,
      openId: "cruzamento-test-user",
      email: "cruzamento@example.com",
      name: "Cruzamento Test",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };
    const ctx: TrpcContext = {
      user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    
    // With no data for this user, should return early with success: false
    const result = await caller.cruzamento.analisar();
    expect(result).toHaveProperty("success");
    expect(result.success).toBe(false);
    expect(result).toHaveProperty("message");
  });
});
