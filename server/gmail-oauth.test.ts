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

describe("gmailOAuth", () => {
  describe("getAuthUrl", () => {
    it("generates a Google OAuth URL with correct parameters", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.gmailOAuth.getAuthUrl({
        origin: "https://example.com",
      });

      expect(result).toBeDefined();
      expect(result.url).toBeDefined();
      expect(typeof result.url).toBe("string");
      // Should point to Google OAuth
      expect(result.url).toContain("accounts.google.com");
      // Should contain the redirect URI
      expect(result.url).toContain("redirect_uri");
      // Should request offline access
      expect(result.url).toContain("access_type=offline");
      // Should include gmail scopes
      expect(result.url).toContain("gmail.readonly");
    });

    it("includes state parameter with userId and origin", async () => {
      const ctx = createAuthContext(42);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.gmailOAuth.getAuthUrl({
        origin: "https://myapp.example.com",
      });

      // State should be base64url encoded
      expect(result.url).toContain("state=");
      
      // Extract state from URL
      const url = new URL(result.url);
      const state = url.searchParams.get("state");
      expect(state).toBeDefined();
      
      // Decode state
      const decoded = JSON.parse(Buffer.from(state!, "base64url").toString("utf-8"));
      expect(decoded.userId).toBe(42);
      expect(decoded.origin).toBe("https://myapp.example.com");
    });

    it("uses the correct redirect URI based on origin", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.gmailOAuth.getAuthUrl({
        origin: "https://condoassist.manus.space",
      });

      const url = new URL(result.url);
      const redirectUri = url.searchParams.get("redirect_uri");
      expect(redirectUri).toBe("https://condoassist.manus.space/api/google/oauth/callback");
    });

    it("rejects unauthenticated requests", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.gmailOAuth.getAuthUrl({ origin: "https://example.com" })
      ).rejects.toThrow();
    });
  });

  describe("getStatus", () => {
    it("returns disconnected status when no token exists", async () => {
      const ctx = createAuthContext(99999); // User with no tokens
      const caller = appRouter.createCaller(ctx);

      const result = await caller.gmailOAuth.getStatus();

      expect(result).toBeDefined();
      expect(result.connected).toBe(false);
    });

    it("rejects unauthenticated requests", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.gmailOAuth.getStatus()).rejects.toThrow();
    });
  });

  describe("disconnect", () => {
    it("rejects unauthenticated requests", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.gmailOAuth.disconnect()).rejects.toThrow();
    });

    it("returns success when disconnecting (even if no token exists)", async () => {
      const ctx = createAuthContext(99998);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.gmailOAuth.disconnect();
      expect(result).toEqual({ success: true });
    });
  });
});

describe("google-oauth module", () => {
  it("exports getGoogleAuthUrl function", async () => {
    const { getGoogleAuthUrl } = await import("./google-oauth");
    expect(typeof getGoogleAuthUrl).toBe("function");
  });

  it("exports refreshGoogleToken function", async () => {
    const { refreshGoogleToken } = await import("./google-oauth");
    expect(typeof refreshGoogleToken).toBe("function");
  });

  it("exports registerGoogleOAuthRoutes function", async () => {
    const { registerGoogleOAuthRoutes } = await import("./google-oauth");
    expect(typeof registerGoogleOAuthRoutes).toBe("function");
  });

  it("getGoogleAuthUrl returns a valid URL string", async () => {
    const { getGoogleAuthUrl } = await import("./google-oauth");
    const url = getGoogleAuthUrl("https://test.example.com", 1);
    
    expect(typeof url).toBe("string");
    expect(url).toContain("https://accounts.google.com/o/oauth2/v2/auth");
    expect(url).toContain("response_type=code");
    expect(url).toContain("prompt=consent");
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
      expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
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
      expiresAt: new Date(Date.now() - 3600000), // 1 hour ago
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
