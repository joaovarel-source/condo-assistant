import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Mail, CheckCircle2, AlertCircle, Download, Link2, Unlink, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useSearch } from "wouter";

export default function GmailSync() {
  const [selectedCondominioId, setSelectedCondominioId] = useState<number | undefined>();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncType, setSyncType] = useState<'unread' | 'all'>('unread');
  const [periodMonths, setPeriodMonths] = useState(3);

  // Query para verificar status da conexao Gmail (via Google OAuth tokens)
  const { data: gmailOAuthStatus, refetch: refetchGmailStatus } = trpc.gmailOAuth.getStatus.useQuery();
  const { data: condominios } = trpc.condominios.list.useQuery();
  const { data: comunicacoes } = trpc.comunicacoes.list.useQuery({ limit: 10 });

  // Mutation para obter URL de autorizacao Google
  const getAuthUrlMutation = trpc.gmailOAuth.getAuthUrl.useMutation({
    onSuccess: (data) => {
      // Redirecionar para Google OAuth consent
      window.location.href = data.url;
    },
    onError: (error) => {
      toast.error(`Erro ao conectar Gmail: ${error.message}`);
    },
  });

  // Mutation para desconectar Gmail
  const disconnectMutation = trpc.gmailOAuth.disconnect.useMutation({
    onSuccess: () => {
      toast.success("Gmail desconectado com sucesso");
      refetchGmailStatus();
    },
    onError: (error) => {
      toast.error(`Erro ao desconectar: ${error.message}`);
    },
  });

  // Mutation para sincronizar emails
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

  // Verificar query params para feedback do callback OAuth
  const searchString = useSearch();
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    if (params.get("gmail_connected") === "true") {
      toast.success("Gmail conectado com sucesso! Pode agora sincronizar os seus e-mails.");
      refetchGmailStatus();
      // Limpar query params
      window.history.replaceState({}, "", "/gmail-sync");
    }
    if (params.get("gmail_error")) {
      toast.error(`Erro ao conectar Gmail: ${params.get("gmail_error")}`);
      window.history.replaceState({}, "", "/gmail-sync");
    }
  }, [searchString]);

  const handleConnectGmail = () => {
    getAuthUrlMutation.mutate({ origin: window.location.origin });
  };

  const handleDisconnectGmail = () => {
    disconnectMutation.mutate();
  };

  const handleSync = async () => {
    if (!gmailOAuthStatus?.connected) {
      toast.error("Gmail nao esta conectado. Conecte primeiro.");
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

  const isGmailConnected = gmailOAuthStatus?.connected === true;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sincronizacao Gmail</h1>
          <p className="text-muted-foreground mt-2">
            Conecte a sua conta Gmail e sincronize e-mails com a plataforma
          </p>
        </div>
      </div>

      {/* Gmail Connection Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Conexao Gmail
          </CardTitle>
          <CardDescription>
            Conecte a sua conta Google para permitir a leitura de e-mails
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isGmailConnected ? (
            <>
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Gmail esta conectado e pronto para sincronizacao.
                  {gmailOAuthStatus?.lastSync && (
                    <span className="block text-xs mt-1">
                      Ultima atualizacao: {new Date(gmailOAuthStatus.lastSync).toLocaleString("pt-PT")}
                    </span>
                  )}
                </AlertDescription>
              </Alert>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetchGmailStatus()}
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Verificar Status
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDisconnectGmail}
                  disabled={disconnectMutation.isPending}
                  className="gap-2"
                >
                  <Unlink className="h-4 w-4" />
                  Desconectar Gmail
                </Button>
              </div>
            </>
          ) : (
            <>
              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  Gmail nao esta conectado. Clique no botao abaixo para autorizar o acesso a leitura dos seus e-mails.
                </AlertDescription>
              </Alert>

              {gmailOAuthStatus && 'error' in gmailOAuthStatus && gmailOAuthStatus.error && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {String(gmailOAuthStatus.error)}
                  </AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleConnectGmail}
                size="lg"
                disabled={getAuthUrlMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium gap-2"
              >
                {getAuthUrlMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Link2 className="h-5 w-5" />
                )}
                Conectar Conta Gmail
              </Button>

              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">
                  <strong>Nota:</strong> Sera redirecionado para o Google para autorizar o acesso. Apenas pedimos permissao de leitura dos seus e-mails. Nao enviamos nem modificamos nenhum e-mail.
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Sync Controls - Only show when Gmail is connected */}
      {isGmailConnected && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Sincronizar E-mails
            </CardTitle>
            <CardDescription>
              Escolha o tipo de sincronizacao e inicie o processo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Tipo de Sincronizacao */}
            <div>
              <label className="text-sm font-medium mb-3 block">
                Tipo de Sincronizacao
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
                  <div className="text-sm font-medium">Nao Lidos</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Apenas e-mails nao lidos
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
                    Primeira sincronizacao
                  </div>
                </button>
              </div>
            </div>

            {/* Periodo para sincronizacao completa */}
            {syncType === 'all' && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Periodo (meses)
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
                  Sincronizara e-mails dos ultimos {periodMonths} meses
                </p>
              </div>
            )}

            {/* Condominio */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Condominio (opcional)
              </label>
              <select
                value={selectedCondominioId || ""}
                onChange={(e) =>
                  setSelectedCondominioId(e.target.value ? parseInt(e.target.value) : undefined)
                }
                className="w-full px-3 py-2 border rounded-md bg-background"
              >
                <option value="">Todos os condominios</option>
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
                  <strong>Primeira Sincronizacao:</strong> Isto pode levar alguns minutos. Apos a primeira sincronizacao, as proximas sincronizacoes usarao apenas e-mails nao lidos para ser mais rapido.
                </AlertDescription>
              </Alert>
            )}

            <Button
              onClick={handleSync}
              disabled={!isGmailConnected || isSyncing}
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
                    : 'Sincronizar Nao Lidos'
                  }
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Recent Synced Emails */}
      <Card>
        <CardHeader>
          <CardTitle>E-mails Recentes</CardTitle>
          <CardDescription>
            Ultimos e-mails sincronizados da sua caixa de entrada
          </CardDescription>
        </CardHeader>
        <CardContent>
          {comunicacoes && comunicacoes.length > 0 ? (
            <div className="space-y-3">
              {comunicacoes.map((com: any) => (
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
                        {(com.informacoesExtraidas as any)?.categoria || "outro"}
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
            <h4 className="font-medium mb-2">1. Conectar Gmail</h4>
            <p className="text-muted-foreground">
              Clique em "Conectar Conta Gmail" para autorizar o acesso de leitura. Este passo e separado do login na plataforma e usa a sua conta Google.
            </p>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">2. Primeira Sincronizacao</h4>
            <p className="text-muted-foreground">
              Selecione "Todos" para sincronizar todos os e-mails do periodo escolhido. Isto permite ter um historico completo de comunicacoes.
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-2">3. Sincronizacoes Posteriores</h4>
            <p className="text-muted-foreground">
              Use "Nao Lidos" para sincronizar apenas e-mails novos. Isto e muito mais rapido e eficiente.
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-2">O que Acontece</h4>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>E-mails sao lidos do Gmail automaticamente</li>
              <li>Categorizacao automatica usando IA (obras, quotas, reclamacoes, etc.)</li>
              <li>Extracao de informacoes-chave de cada comunicacao</li>
              <li>Organizacao centralizada na plataforma</li>
              <li>Geracao de propostas de decisao baseadas nos e-mails</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
