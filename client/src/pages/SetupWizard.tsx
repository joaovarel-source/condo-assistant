import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, Mail, Database, Settings, ArrowRight, AlertCircle, FileText, Brain } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type SetupStep = 'welcome' | 'comunicacoes' | 'improxy' | 'complete';

export default function SetupWizard() {
  const [currentStep, setCurrentStep] = useState<SetupStep>('welcome');
  const [improxyEmail, setImproxEmail] = useState('');
  const [improxyPassword, setImproxPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const saveCredsMutation = trpc.settings.saveImproxyCredentials.useMutation();
  const syncMutation = trpc.improxyData.syncNow.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(`Improxy configurado! ${data.condominios} condominios e ${data.ocorrencias} ocorrencias importados.`);
      } else {
        toast.warning(`Credenciais guardadas mas sync falhou: ${data.error}`);
      }
      setCurrentStep('complete');
    },
    onError: (error: any) => {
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
      // First save credentials, then sync
      await saveCredsMutation.mutateAsync({ email: improxyEmail, password: improxyPassword });
      await syncMutation.mutateAsync();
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
                Vamos configurar a sua plataforma de gestao de condominios em 3 passos
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <FileText className="h-6 w-6 text-blue-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold">Importar Comunicacoes</h3>
                  <p className="text-sm text-muted-foreground">
                    Cole e-mails ou carregue documentos para analise automatica com IA
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <Database className="h-6 w-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold">Improxy</h3>
                  <p className="text-sm text-muted-foreground">
                    Importe dados dos seus condominios automaticamente
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <Brain className="h-6 w-6 text-purple-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold">Analise com IA</h3>
                  <p className="text-sm text-muted-foreground">
                    Receba propostas inteligentes e categorizacao automatica
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setCurrentStep('comunicacoes')}
              size="lg"
              className="w-full"
            >
              Comecar Configuracao
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );

      case 'comunicacoes':
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Importar Comunicacoes</h2>
              <p className="text-muted-foreground">
                Como funcionam as comunicacoes no CondoAssist
              </p>
            </div>

            <Alert className="border-blue-200 bg-blue-50">
              <Mail className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                O CondoAssist analisa automaticamente os seus e-mails e documentos com IA para categorizar, resumir e sugerir acoes.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <h3 className="font-semibold">Como importar comunicacoes:</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span><strong>Copiar e colar</strong> - Cole o texto de um e-mail ou carta</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span><strong>Upload de ficheiros</strong> - Carregue PDFs ou imagens</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span><strong>Análise Externa</strong> - Preparar documentos para análise manual</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span><strong>Histórico Completo</strong> - Rastreabilidade total de todas as operações</span>
                </li>
              </ul>
            </div>

            <p className="text-xs text-muted-foreground">
              Pode comecar a importar comunicacoes a qualquer momento na pagina de Comunicacoes.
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
                Proximo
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
                  As suas credenciais sao encriptadas e nunca sao partilhadas
                </AlertDescription>
              </Alert>
            </div>

            <p className="text-xs text-muted-foreground">
              Pode saltar este passo e configurar o Improxy mais tarde.
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('comunicacoes')}
                className="flex-1"
              >
                Voltar
              </Button>
              <Button
                onClick={() => {
                  if (improxyEmail && improxyPassword) {
                    handleImproxSetup();
                  } else {
                    setCurrentStep('complete');
                  }
                }}
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? "Conectando..." : (improxyEmail && improxyPassword) ? "Conectar" : "Saltar"}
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
                A sua plataforma esta configurada e pronta para usar
              </p>
            </div>

            <div className="bg-accent/50 p-4 rounded-lg space-y-2 text-sm text-left">
              <p>
                <strong>Comunicacoes:</strong> Importe e-mails e documentos para analise com IA
              </p>
              <p>
                <strong>Improxy:</strong> {improxyEmail ? "Dados importados com sucesso" : "Configure mais tarde nas definicoes"}
              </p>
              <p>
                <strong>IA:</strong> Analisando comunicacoes e gerando propostas automaticamente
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
          <CardTitle>Configuracao Inicial</CardTitle>
          <CardDescription>
            Passo {currentStep === 'welcome' ? 1 : currentStep === 'comunicacoes' ? 2 : currentStep === 'improxy' ? 3 : 4} de 4
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderStep()}
        </CardContent>
      </Card>
    </div>
  );
}
