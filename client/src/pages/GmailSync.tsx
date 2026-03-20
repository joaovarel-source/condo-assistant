import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Mail, CheckCircle2, AlertCircle, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function GmailSync() {
  const [selectedCondominioId, setSelectedCondominioId] = useState<number | undefined>();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncType, setSyncType] = useState<'unread' | 'all'>('unread');
  const [periodMonths, setPeriodMonths] = useState(3);

  const { data: gmailStatus } = trpc.gmail.getStatus.useQuery();
  const { data: condominios } = trpc.condominios.list.useQuery();
  const { data: comunicacoes } = trpc.comunicacoes.list.useQuery({ limit: 10 });

  const syncMutation = trpc.gmail.sync.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setIsSyncing(false);
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
      setIsSyncing(false);
    },
  });

  const handleSync = async () => {
    if (!gmailStatus?.configured) {
      toast.error("Gmail não está configurado");
      return;
    }

    setIsSyncing(true);
    try {
      await syncMutation.mutateAsync({
        condominioId: selectedCondominioId,
        syncType,
        periodMonths,
      });
    } catch (error) {
      console.error("Erro ao sincronizar:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sincronização Gmail</h1>
          <p className="text-muted-foreground mt-2">
            Sincronize e-mails do Gmail com a plataforma
          </p>
        </div>
      </div>

      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Status do Gmail
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {gmailStatus?.configured ? (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Gmail está configurado e pronto para sincronização
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                Gmail não está configurado. Faça login com Gmail para ativar a sincronização.
              </AlertDescription>
            </Alert>
          )}

          <div className="pt-4 space-y-4">
            {/* Tipo de Sincronização */}
            <div>
              <label className="text-sm font-medium mb-3 block">
                Tipo de Sincronização
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setSyncType('unread')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    syncType === 'unread'
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="text-sm font-medium">Não Lidos</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Apenas e-mails não lidos
                  </div>
                </button>
                <button
                  onClick={() => setSyncType('all')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    syncType === 'all'
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="text-sm font-medium">Todos</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Primeira sincronização
                  </div>
                </button>
              </div>
            </div>

            {/* Período para sincronização completa */}
            {syncType === 'all' && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Período (meses)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="1"
                    max="36"
                    value={periodMonths}
                    onChange={(e) => setPeriodMonths(parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-sm font-medium w-12 text-right">
                    {periodMonths}m
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Sincronizará e-mails dos últimos {periodMonths} meses
                </p>
              </div>
            )}

            {/* Condomínio */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Condomínio (opcional)
              </label>
              <select
                value={selectedCondominioId || ""}
                onChange={(e) =>
                  setSelectedCondominioId(e.target.value ? parseInt(e.target.value) : undefined)
                }
                className="w-full px-3 py-2 border rounded-md bg-background"
              >
                <option value="">Todos os condomínios</option>
                {condominios?.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            {/* Info Alert */}
            {syncType === 'all' && (
              <Alert className="border-blue-200 bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800 text-sm">
                  <strong>Primeira Sincronização:</strong> Isto pode levar alguns minutos. Após a primeira sincronização, as próximas sincronizações usarão apenas e-mails não lidos para ser mais rápido.
                </AlertDescription>
              </Alert>
            )}

            <Button
              onClick={handleSync}
              disabled={!gmailStatus?.configured || isSyncing}
              className="w-full"
              size="lg"
            >
              {isSyncing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sincronizando...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  {syncType === 'all' 
                    ? `Sincronizar Todos (${periodMonths}m)`
                    : 'Sincronizar Não Lidos'
                  }
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Synced Emails */}
      <Card>
        <CardHeader>
          <CardTitle>E-mails Recentes</CardTitle>
          <CardDescription>
            Últimos e-mails sincronizados da sua caixa de entrada
          </CardDescription>
        </CardHeader>
        <CardContent>
          {comunicacoes && comunicacoes.length > 0 ? (
            <div className="space-y-3">
              {comunicacoes.map(com => (
                <div
                  key={com.id}
                  className="p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-1">
                    <p className="font-medium text-sm">{com.assunto}</p>
                    <Badge className="text-xs">
                      {com.tipo === "email_recebido" ? "Recebido" : com.tipo}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    De: {com.remetente || "Desconhecido"}
                  </p>
                  <div className="text-xs text-muted-foreground">
                    <p>
                      Categoria:{" "}
                      <Badge variant="outline" className="text-xs">
                        outro
                      </Badge>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhum e-mail sincronizado ainda
            </p>
          )}
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card>
        <CardHeader>
          <CardTitle>Como Funciona</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <h4 className="font-medium mb-2">Primeira Sincronização</h4>
            <p className="text-muted-foreground">
              Selecione "Todos" para sincronizar todos os e-mails do período escolhido. Isto permite que você tenha um histórico completo de comunicações desde o início.
            </p>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Sincronizações Posteriores</h4>
            <p className="text-muted-foreground">
              Use "Não Lidos" para sincronizar apenas e-mails novos. Isto é muito mais rápido e eficiente.
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-2">O que Acontece</h4>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>E-mails são lidos do Gmail automaticamente</li>
              <li>Categorização automática usando IA (obras, quotas, reclamações, etc.)</li>
              <li>Extração de informações-chave de cada comunicação</li>
              <li>Organização centralizada na plataforma</li>
              <li>Geração de propostas de decisão baseadas nos e-mails</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
