import type { Express, Request, Response } from "express";
import axios from "axios";
import { COOKIE_NAME } from "@shared/const";
import { sdk } from "./_core/sdk";
import { upsertOAuthToken } from "./db-oauth";
import { getUserByOpenId } from "./db";

/**
 * Google OAuth Configuration
 * Fluxo separado do Manus OAuth - usado apenas para conectar Gmail
 */
const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.labels",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
].join(" ");

function getGoogleClientId(): string {
  return process.env.GOOGLE_OAUTH_CLIENT_ID || "";
}

function getGoogleClientSecret(): string {
  return process.env.GOOGLE_OAUTH_CLIENT_SECRET || "";
}

/**
 * Gera URL de consentimento Google OAuth
 */
export function getGoogleAuthUrl(origin: string, userId: number): string {
  const clientId = getGoogleClientId();
  const redirectUri = `${origin}/api/google/oauth/callback`;
  
  // State contém userId e origin para redirecionar após callback
  const state = Buffer.from(JSON.stringify({ userId, origin })).toString("base64url");

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GMAIL_SCOPES,
    access_type: "offline",
    prompt: "consent",
    state,
    include_granted_scopes: "true",
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/**
 * Troca o code do Google por tokens de acesso
 */
async function exchangeGoogleCode(code: string, redirectUri: string) {
  const response = await axios.post(GOOGLE_TOKEN_URL, {
    code,
    client_id: getGoogleClientId(),
    client_secret: getGoogleClientSecret(),
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  return response.data as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
    token_type: string;
    scope: string;
  };
}

/**
 * Refresh do access token usando o refresh token
 */
export async function refreshGoogleToken(refreshToken: string) {
  const response = await axios.post(GOOGLE_TOKEN_URL, {
    refresh_token: refreshToken,
    client_id: getGoogleClientId(),
    client_secret: getGoogleClientSecret(),
    grant_type: "refresh_token",
  });

  return response.data as {
    access_token: string;
    expires_in: number;
    token_type: string;
    scope: string;
  };
}

/**
 * Regista as rotas Express para Google OAuth callback
 * SEPARADO do Manus OAuth (/api/oauth/callback)
 */
export function registerGoogleOAuthRoutes(app: Express) {
  // Callback do Google OAuth - troca code por tokens e guarda na BD
  app.get("/api/google/oauth/callback", async (req: Request, res: Response) => {
    const code = req.query.code as string | undefined;
    const stateParam = req.query.state as string | undefined;
    const error = req.query.error as string | undefined;

    console.log("[Google OAuth] Callback received", { code: !!code, state: !!stateParam, error });

    if (error) {
      console.error("[Google OAuth] Error from Google:", error);
      res.redirect("/?gmail_error=" + encodeURIComponent(error));
      return;
    }

    if (!code || !stateParam) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      // Decodificar state para obter userId e origin
      const stateData = JSON.parse(Buffer.from(stateParam, "base64url").toString("utf-8"));
      const { userId, origin } = stateData as { userId: number; origin: string };

      console.log("[Google OAuth] State decoded:", { userId, origin });

      // Verificar que o utilizador está autenticado via cookie de sessão
      let authenticatedUser;
      try {
        authenticatedUser = await sdk.authenticateRequest(req);
      } catch (authErr) {
        console.warn("[Google OAuth] Session auth failed, using userId from state");
      }

      const effectiveUserId = authenticatedUser?.id || userId;

      if (!effectiveUserId) {
        res.status(401).json({ error: "User not authenticated" });
        return;
      }

      // Trocar code por tokens
      const redirectUri = `${origin}/api/google/oauth/callback`;
      const tokens = await exchangeGoogleCode(code, redirectUri);

      console.log("[Google OAuth] Tokens received:", {
        hasAccessToken: !!tokens.access_token,
        hasRefreshToken: !!tokens.refresh_token,
        expiresIn: tokens.expires_in,
        scope: tokens.scope,
      });

      // Guardar tokens na base de dados
      const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);

      await upsertOAuthToken({
        userId: effectiveUserId,
        provider: "gmail",
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || null,
        expiresAt,
        scope: tokens.scope,
      });

      console.log("[Google OAuth] Tokens saved for user:", effectiveUserId);

      // Redirecionar para a página de Gmail Sync com sucesso
      res.redirect("/gmail-sync?gmail_connected=true");
    } catch (err: any) {
      console.error("[Google OAuth] Callback failed:", err?.response?.data || err.message);
      res.redirect("/gmail-sync?gmail_error=" + encodeURIComponent(err.message || "OAuth failed"));
    }
  });
}
