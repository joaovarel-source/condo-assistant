 (cd "$(git rev-parse --show-toplevel)" && git apply --3way <<'EOF' 
diff --git a/client/src/const.ts b/client/src/const.ts
index 99990633c211f1d46b3e65dec069142288c449c6..b37811bbf2d428f3c1ec3899a34bec0a7a187f86 100644
--- a/client/src/const.ts
+++ b/client/src/const.ts
@@ -1,17 +1,37 @@
 export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
 
+const MISSING_OAUTH_CONFIG_PATH = "/login?error=oauth_config_missing";
+
+export const hasOAuthPortalConfig = (): boolean => {
+  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
+  const appId = import.meta.env.VITE_APP_ID;
+  return Boolean(oauthPortalUrl && appId);
+};
+
 // Generate login URL at runtime so redirect URI reflects the current origin.
 export const getLoginUrl = () => {
   const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
   const appId = import.meta.env.VITE_APP_ID;
   const redirectUri = `${window.location.origin}/api/oauth/callback`;
   const state = btoa(redirectUri);
 
-  const url = new URL(`${oauthPortalUrl}/app-auth`);
-  url.searchParams.set("appId", appId);
-  url.searchParams.set("redirectUri", redirectUri);
-  url.searchParams.set("state", state);
-  url.searchParams.set("type", "signIn");
+  if (!oauthPortalUrl || !appId) {
+    console.error(
+      "[OAuth] Missing VITE_OAUTH_PORTAL_URL or VITE_APP_ID. Redirecting to local login page."
+    );
+    return MISSING_OAUTH_CONFIG_PATH;
+  }
+
+  try {
+    const url = new URL("app-auth", oauthPortalUrl.endsWith("/") ? oauthPortalUrl : `${oauthPortalUrl}/`);
+    url.searchParams.set("appId", appId);
+    url.searchParams.set("redirectUri", redirectUri);
+    url.searchParams.set("state", state);
+    url.searchParams.set("type", "signIn");
 
-  return url.toString();
+    return url.toString();
+  } catch (error) {
+    console.error("[OAuth] Invalid VITE_OAUTH_PORTAL_URL.", error);
+    return MISSING_OAUTH_CONFIG_PATH;
+  }
 };
 
EOF
)
 (cd "$(git rev-parse --show-toplevel)" && git apply --3way <<'EOF' 
diff --git a/client/src/const.ts b/client/src/const.ts
index 99990633c211f1d46b3e65dec069142288c449c6..fdeb050e010d6ddd4ce3395b71eb710a645ae8e9 100644
--- a/client/src/const.ts
+++ b/client/src/const.ts
@@ -1,17 +1,44 @@
 export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
 
+const MISSING_OAUTH_CONFIG_PATH = "/login?error=oauth_config_missing";
+
+const getOAuthConfig = () => ({
+  oauthPortalUrl: import.meta.env.VITE_OAUTH_PORTAL_URL,
+  appId: import.meta.env.VITE_APP_ID,
+});
+
+const getPortalBaseUrl = (oauthPortalUrl: string) =>
+  oauthPortalUrl.endsWith("/") ? oauthPortalUrl : `${oauthPortalUrl}/`;
+
+export const hasOAuthPortalConfig = (): boolean => {
+  const { oauthPortalUrl, appId } = getOAuthConfig();
+  return Boolean(oauthPortalUrl && appId);
+};
+
 // Generate login URL at runtime so redirect URI reflects the current origin.
 export const getLoginUrl = () => {
-  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
-  const appId = import.meta.env.VITE_APP_ID;
+  const { oauthPortalUrl, appId } = getOAuthConfig();
   const redirectUri = `${window.location.origin}/api/oauth/callback`;
   const state = btoa(redirectUri);
 
-  const url = new URL(`${oauthPortalUrl}/app-auth`);
+  if (!oauthPortalUrl || !appId) {
+    console.error(
+      "[OAuth] Missing VITE_OAUTH_PORTAL_URL or VITE_APP_ID. Redirecting to local login page."
+    );
+    return MISSING_OAUTH_CONFIG_PATH;
+  }
+
+  const portalBaseUrl = getPortalBaseUrl(oauthPortalUrl);
+  if (!URL.canParse("app-auth", portalBaseUrl)) {
+    console.error("[OAuth] Invalid VITE_OAUTH_PORTAL_URL.", oauthPortalUrl);
+    return MISSING_OAUTH_CONFIG_PATH;
+  }
+
+  const url = new URL("app-auth", portalBaseUrl);
   url.searchParams.set("appId", appId);
   url.searchParams.set("redirectUri", redirectUri);
   url.searchParams.set("state", state);
   url.searchParams.set("type", "signIn");
 
   return url.toString();
 };
 
EOF
)
