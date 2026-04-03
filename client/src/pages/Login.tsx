  (cd "$(git rev-parse --show-toplevel)" && git apply --3way <<'EOF' 
diff --git a/client/src/pages/Login.tsx b/client/src/pages/Login.tsx
index 893b5097370f3ca52f9c54a82334d48f486b4cc2..f88cec9df09965c1e1097851b01e9375305c5b7d 100644
--- a/client/src/pages/Login.tsx
+++ b/client/src/pages/Login.tsx
@@ -1,92 +1,104 @@
 import { useAuth } from "@/_core/hooks/useAuth";
 import { Button } from "@/components/ui/button";
 import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
 import { Building2, ArrowRight, Zap, BarChart3, Mail, Database } from "lucide-react";
 import { useEffect } from "react";
 import { useLocation } from "wouter";
-import { getLoginUrl } from "@/const";
+import { getLoginUrl, hasOAuthPortalConfig } from "@/const";
 
 export default function Login() {
   const { user, loading } = useAuth();
   const [, setLocation] = useLocation();
 
   // Se já está autenticado, redirecionar para home
   useEffect(() => {
     if (user) {
       setLocation("/");
     }
   }, [user, setLocation]);
 
+  const oauthConfigured = hasOAuthPortalConfig();
+
   const handleLogin = () => {
+    if (!oauthConfigured) return;
     // Redirecionar para login
     window.location.href = getLoginUrl();
   };
 
   if (loading) {
     return (
       <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
         <div className="animate-pulse text-white text-lg">A carregar...</div>
       </div>
     );
   }
 
   return (
     <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
       <div className="w-full max-w-md space-y-6">
         {/* Header */}
         <div className="text-center space-y-2">
           <div className="flex items-center justify-center gap-3 mb-2">
             <Building2 className="h-10 w-10 text-blue-400" />
           </div>
           <h1 className="text-4xl font-bold text-white tracking-tight">
             CondoAssist
           </h1>
           <p className="text-slate-400">
             Sistema manual de gestão de condomínios
           </p>
         </div>
 
         {/* Main Card */}
         <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
           <CardHeader className="space-y-2">
             <CardTitle className="text-2xl text-white">Bem-vindo</CardTitle>
             <CardDescription className="text-slate-400">
               Faca login para aceder ao sistema
             </CardDescription>
           </CardHeader>
           <CardContent className="space-y-6">
             {/* Login Button */}
             <Button
               onClick={handleLogin}
               size="lg"
-              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium"
+              disabled={!oauthConfigured}
+              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
             >
               <ArrowRight className="mr-2 h-5 w-5" />
               Entrar na Plataforma
             </Button>
 
+            {!oauthConfigured && (
+              <div className="rounded-md border border-red-400/40 bg-red-500/10 p-3">
+                <p className="text-xs text-red-200">
+                  Configuração de autenticação em falta. Defina <code className="font-mono">VITE_OAUTH_PORTAL_URL</code> e <code className="font-mono">VITE_APP_ID</code> no ambiente para ativar o login.
+                </p>
+              </div>
+            )}
+
             {/* Features */}
             <div className="space-y-3 pt-4 border-t border-slate-700">
               <h3 className="text-sm font-semibold text-slate-300">
                 O que pode fazer:
               </h3>
               <ul className="space-y-2">
                 <li className="flex items-start gap-3">
                   <Mail className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                   <span className="text-sm text-slate-300">
                     Sincronizar e-mails do Gmail
                   </span>
                 </li>
                 <li className="flex items-start gap-3">
                   <Database className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                   <span className="text-sm text-slate-300">
                     Integracao segura com o Improxy
                   </span>
                 </li>
                 <li className="flex items-start gap-3">
                   <Zap className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                   <span className="text-sm text-slate-300">
                     Gestão de ocorrências e tarefas
                   </span>
                 </li>
                 <li className="flex items-start gap-3">
 
EOF
)
