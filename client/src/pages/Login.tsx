import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, ArrowRight, Shield, Zap, BarChart3 } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Login() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Se já está autenticado, redirecionar para home
  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const handleGoogleLogin = () => {
    // Redirecionar para o OAuth do Google
    const clientId = import.meta.env.VITE_APP_ID;
    const redirectUri = `${window.location.origin}/api/oauth/callback`;
    const scope = "openid email profile";
    
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(scope)}`;
    
    window.location.href = googleAuthUrl;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-white tracking-tight">
            CondoAssist
          </h1>
          <p className="text-slate-400">
            O seu assistente inteligente de gestão de condomínios
          </p>
        </div>

        {/* Main Card */}
        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl">Bem-vindo</CardTitle>
            <CardDescription>
              Faça login com a sua conta Google para começar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Google Login Button */}
            <Button
              onClick={handleGoogleLogin}
              size="lg"
              className="w-full bg-white text-slate-900 hover:bg-slate-100 font-medium"
            >
              <Mail className="mr-2 h-5 w-5" />
              Entrar com Google
            </Button>

            {/* Features */}
            <div className="space-y-3 pt-4 border-t border-slate-700">
              <h3 className="text-sm font-semibold text-slate-300">
                O que pode fazer:
              </h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-slate-300">
                    Sincronizar e-mails do Gmail automaticamente
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-slate-300">
                    Integração segura com o Improxy
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Zap className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-slate-300">
                    Propostas de decisão com IA
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <BarChart3 className="h-5 w-5 text-purple-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-slate-300">
                    Relatórios e análises avançadas
                  </span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Info */}
        <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4 space-y-2">
          <p className="text-xs text-slate-400">
            <strong>Privacidade:</strong> Usamos apenas o seu email e nome. Nunca compartilhamos dados com terceiros.
          </p>
          <p className="text-xs text-slate-400">
            <strong>Segurança:</strong> Todas as comunicações são encriptadas e protegidas.
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500">
          Ao entrar, concorda com os nossos Termos de Serviço
        </p>
      </div>
    </div>
  );
}
