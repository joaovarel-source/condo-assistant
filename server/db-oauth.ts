import { eq, and } from "drizzle-orm";
import { getDb } from "./db";
import { oauthTokens, InsertOAuthToken } from "../drizzle/schema";

/**
 * Obter token OAuth para um utilizador e provider
 */
export async function getOAuthToken(userId: number, provider: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(oauthTokens)
    .where(and(eq(oauthTokens.userId, userId), eq(oauthTokens.provider, provider)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Criar ou atualizar token OAuth
 */
export async function upsertOAuthToken(data: InsertOAuthToken) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getOAuthToken(data.userId, data.provider);

  if (existing) {
    // Atualizar token existente
    await db
      .update(oauthTokens)
      .set({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresAt: data.expiresAt,
        scope: data.scope,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(oauthTokens.userId, data.userId),
          eq(oauthTokens.provider, data.provider)
        )
      );
  } else {
    // Criar novo token
    await db.insert(oauthTokens).values(data);
  }
}

/**
 * Verificar se o token está expirado
 */
export function isTokenExpired(token: typeof oauthTokens.$inferSelect): boolean {
  if (!token.expiresAt) return false;
  return new Date() > new Date(token.expiresAt);
}
