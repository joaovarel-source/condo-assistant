import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, Mail, Database, Settings, ArrowRight, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link2 } from "lucide-react";

type SetupStep = 'welcome' | 'gmail' | 'improxy' | 'complete';

export default function SetupWizard() {
  const [currentStep, setCurrentStep] = useState<SetupStep>('welcome');
  const [improxyEmail, setImproxEmail] = useState('');
  const [improxyPassword, setImproxPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { data: gmailOAuthStatus, refetch: refetchGmailStatus } = trpc.gmailOAuth.getStatus.useQuery();

  const getAuthUrlMutation = trpc.gmailOAuth.getAuthUrl.useMutation({
    onSuccess: (data) => {
      window.location.href = data.url;
    },
    onError: (error) => {
      toast.error(`Erro ao conectar Gmail: ${error.message}`);
    },
  });
  const improxySync = trpc.improxy.sync.useMutation({
    onSuccess: () => {
      toast.success("Improxy configurado com sucesso!");
      setCurrentStep('complete');
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  const handleImproxSetup = async () => {
    if (!improxyEmail || !improxyPassword) {
      toast.error("Preencha todos os campos");
      return;
    }

    setIsLoading(true);
    try {
      await improxySync.mutateAsync({
        email: improxyEmail,
        password: improxyPassword,
      });
    } catch (error) {
      console.error("Erro ao configurar Improxy:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Bem-vindo ao CondoAssist</h2>
              <p className="text-muted-foreground">
                Vamos configurar a sua plataforma de gestão de condomínios em 3 passos
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <Mail className="h-6 w-6 text-blue-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold">Gmail</h3>
                  <p className="text-sm text-muted-foreground">
                    Sincronize automaticamente os seus e-mails
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <Database className="h-6 w-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold">Improxy</h3>
                  <p className="text-sm text-muted-foreground">
                    Importe dados dos seus condomínios
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <Settings className="h-6 w-6 text-purple-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold">Análise & Decisões</h3>
                  <p className="text-sm text-muted-foreground">
                    Receba propostas inteligentes baseadas em IA
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setCurrentStep('gmail')}
              size="lg"
              className="w-full"
            >
              Começar Configuração
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );

      case 'gmail':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Conectar Gmail</h2>
              <p className="text-muted-foreground">
                Autorize o acesso de leitura aos seus e-mails do Gmail
              </p>
            </div>

            {gmailOAuthStatus?.connected ? (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Gmail esta conectado e pronto para sincronizar
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    Gmail nao esta conectado. Clique abaixo para autorizar o acesso.
                  </AlertDescription>
                </Alert>
                <Button
                  onClick={() => getAuthUrlMutation.mutate({ origin: window.location.origin })}
                  disabled={getAuthUrlMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white gap-2"
                >
                  <Link2 className="h-4 w-4" />
                  Conectar Conta Gmail
                </Button>
              </>
            )}

            <div className="space-y-3">
              <h3 className="font-semibold">O que vamos sincronizar:</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  E-mails nao lidos
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Analise automatica com IA
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Categorizacao por tipo
                </li>
              </ul>
            </div>

            <p className="text-xs text-muted-foreground">
              Pode saltar este passo e conectar o Gmail mais tarde na pagina de Sincronizacao.
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('welcome')}
                className="flex-1"
              >
                Voltar
              </Button>
              <Button
                onClick={() => setCurrentStep('improxy')}
                className="flex-1"
              >
                {gmailOAuthStatus?.connected ? 'Proximo' : 'Saltar'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case 'improxy':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Improxy</h2>
              <p className="text-muted-foreground">
                Conecte a sua conta do Improxy
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Email do Improxy
                </label>
                <input
                  type="email"
                  value={improxyEmail}
                  onChange={(e) => setImproxEmail(e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  className="w-full px-3 py-2 border rounded-lg bg-background"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Senha do Improxy
                </label>
                <input
                  type="password"
                  value={improxyPassword}
                  onChange={(e) => setImproxPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border rounded-lg bg-background"
                />
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  As suas credenciais são encriptadas e nunca são partilhadas
                </AlertDescription>
              </Alert>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('gmail')}
                className="flex-1"
              >
                Voltar
              </Button>
              <Button
                onClick={handleImproxSetup}
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? "Conectando..." : "Conectar"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case 'complete':
        return (
          <div className="space-y-6 text-center">
            <div className="flex justify-center">
              <CheckCircle2 className="h-16 w-16 text-green-600" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Tudo Pronto!</h2>
              <p className="text-muted-foreground">
                A sua plataforma está configurada e pronta para usar
              </p>
            </div>

            <div className="bg-accent/50 p-4 rounded-lg space-y-2 text-sm">
              <p>
                <strong>Gmail:</strong> Sincronizando e-mails automaticamente
              </p>
              <p>
                <strong>Improxy:</strong> Dados importados com sucesso
              </p>
              <p>
                <strong>IA:</strong> Analisando comunicações e gerando propostas
              </p>
            </div>

            <Button
              onClick={() => window.location.href = '/'}
              size="lg"
              className="w-full"
            >
              Ir para o Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Configuração Inicial</CardTitle>
          <CardDescription>
            Passo {currentStep === 'welcome' ? 1 : currentStep === 'gmail' ? 2 : currentStep === 'improxy' ? 3 : 4} de 4
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderStep()}
        </CardContent>
      </Card>
    </div>
  );
}
