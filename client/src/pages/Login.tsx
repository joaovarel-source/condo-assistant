import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, ArrowRight, Zap, BarChart3, Mail, Database } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Login() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  // Se já está autenticado, redirecionar para home
  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const handleLogin = () => {
    // Redirecionar para o Manus OAuth (login da aplicação)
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
            O seu assistente inteligente de gestão de condomínios
          </p>
        </div>

        {/* Main Card */}
        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-white">Bem-vindo</CardTitle>
            <CardDescription className="text-slate-400">
              Faca login para aceder a plataforma de gestao
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Login Button - Manus OAuth */}
            <Button
              onClick={handleLogin}
              size="lg"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              <ArrowRight className="mr-2 h-5 w-5" />
              Entrar na Plataforma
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
                  <Database className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-slate-300">
                    Integracao segura com o Improxy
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
            {/* Note about Gmail */}
            <div className="bg-slate-700/50 rounded-lg p-3">
              <p className="text-xs text-slate-400">
                <strong className="text-slate-300">Nota:</strong> Apos entrar na plataforma, podera conectar a sua conta Gmail separadamente na pagina de Sincronizacao Gmail.
              </p>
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
