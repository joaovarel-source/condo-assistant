import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Database, CheckCircle2, AlertCircle, Building2, AlertTriangle, FileText, RefreshCw, Save, Key, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

export default function ImproxySyncPage() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSavingCreds, setIsSavingCreds] = useState(false);

  // Check if credentials are saved
  const credentialsQuery = trpc.settings.getImproxyCredentials.useQuery();

  // Get cached data
  const cachedCondominios = trpc.improxyData.condominios.useQuery();
  const cachedOcorrencias = trpc.improxyData.ocorrencias.useQuery();

  // Sync log
  const syncLogQuery = trpc.syncLog.list.useQuery({ provider: "improxy", limit: 5 });
  const lastSyncQuery = trpc.syncLog.lastSync.useQuery({ provider: "improxy" });

  // Save credentials mutation
  const saveCredsMutation = trpc.settings.saveImproxyCredentials.useMutation({
    onSuccess: () => {
      toast.success("Credenciais guardadas com sucesso!");
      credentialsQuery.refetch();
      setIsSavingCreds(false);
    },
    onError: (error) => {
      toast.error(`Erro ao guardar credenciais: ${error.message}`);
      setIsSavingCreds(false);
    },
  });

  // Main condominios list (unified)
  const mainCondominios = trpc.condominios.list.useQuery();
  const mainOcorrencias = trpc.ocorrencias.list.useQuery({ limit: 500 });

  // Sync mutation (uses saved credentials)
  const syncMutation = trpc.improxyData.syncNow.useMutation({
    onSuccess: (data) => {
      setSyncResult(data);
      if (data.success) {
        toast.success(`Sincronização concluída! ${data.condominios} condomínios e ${data.ocorrencias} ocorrências importados para o sistema.`);
        cachedCondominios.refetch();
        cachedOcorrencias.refetch();
        syncLogQuery.refetch();
        lastSyncQuery.refetch();
        // Also refetch main lists since sync now creates/updates main records
        mainCondominios.refetch();
        mainOcorrencias.refetch();
      } else {
        toast.error(`Erro: ${data.error}`);
      }
      setIsSyncing(false);
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
      setIsSyncing(false);
    },
  });

  // Legacy sync (for first time with manual credentials)
  const legacySyncMutation = trpc.improxy.sync.useMutation({
    onSuccess: (data) => {
      setSyncResult(data);
      if (data.success) {
        toast.success(`Sincronização concluída! ${data.summary?.condominios_count || 0} condomínios e ${data.summary?.ocorrencias_count || 0} ocorrências.`);
      } else {
        toast.error(`Erro: ${data.error}`);
      }
      setIsSyncing(false);
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
      setIsSyncing(false);
    },
  });

  const handleSaveCredentials = () => {
    if (!email || !password) {
      toast.error("Preencha o email e a senha");
      return;
    }
    setIsSavingCreds(true);
    saveCredsMutation.mutate({ email, password });
  };

  const handleSync = () => {
    setIsSyncing(true);
    setSyncResult(null);
    if (credentialsQuery.data?.hasCredentials) {
      syncMutation.mutate();
    } else if (email && password) {
      legacySyncMutation.mutate({ email, password });
    } else {
      toast.error("Configure as credenciais primeiro");
      setIsSyncing(false);
    }
  };

  const hasCredentials = credentialsQuery.data?.hasCredentials;
  const hasCachedData = (cachedCondominios.data?.length || 0) > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sincronização Improxy</h1>
          <p className="text-muted-foreground mt-2">
            Sincronize condomínios e ocorrências diretamente da API REST do Improxy
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasCredentials && (
            <Badge variant="outline" className="text-green-600 border-green-600">
              <Key className="h-3 w-3 mr-1" />
              Credenciais Guardadas
            </Badge>
          )}
          {lastSyncQuery.data && (
            <Badge variant="outline" className="text-blue-600 border-blue-600">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Última sync: {new Date(lastSyncQuery.data.createdAt).toLocaleString('pt-PT')}
            </Badge>
          )}
        </div>
      </div>

      {/* Credentials Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Credenciais do Improxy
          </CardTitle>
          <CardDescription>
            {hasCredentials
              ? `Credenciais guardadas para ${credentialsQuery.data?.email}. Pode atualizar abaixo.`
              : "Insira as suas credenciais do Improxy (admin1.improxy.com) para sincronizar os dados"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Email</label>
                <Input
                  type="email"
                  placeholder={hasCredentials ? credentialsQuery.data?.email : "seu.email@gmail.com"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Senha</label>
                <Input
                  type="password"
                  placeholder={hasCredentials ? "••••••••" : "A sua senha do Improxy"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleSaveCredentials}
                disabled={isSavingCreds || !email || !password}
                variant="outline"
              >
                {isSavingCreds ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Guardar Credenciais
              </Button>

              <Button
                onClick={handleSync}
                disabled={isSyncing || (!hasCredentials && (!email || !password))}
                className="flex-1"
                size="lg"
              >
                {isSyncing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    A sincronizar... (pode demorar até 2 minutos)
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    {hasCredentials ? "Sincronizar Agora" : "Sincronizar com Credenciais Manuais"}
                  </>
                )}
              </Button>
            </div>

            {!hasCredentials && (
              <Alert className="border-blue-500/30 bg-blue-500/10">
                <AlertCircle className="h-4 w-4 text-blue-400" />
                <AlertDescription className="text-blue-300">
                  Guarde as suas credenciais para poder sincronizar automaticamente sem ter de as inserir sempre.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards - from unified data */}
      {(hasCachedData || syncResult?.success) && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-blue-500/10">
                  <Building2 className="h-6 w-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Condomínios Improxy</p>
                  <p className="text-3xl font-bold">
                    {cachedCondominios.data?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-green-500/10">
                  <CheckCircle2 className="h-6 w-6 text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">No Sistema</p>
                  <p className="text-3xl font-bold">
                    {mainCondominios.data?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-amber-500/10">
                  <AlertTriangle className="h-6 w-6 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ocorrências</p>
                  <p className="text-3xl font-bold">
                    {cachedOcorrencias.data?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-purple-500/10">
                  <FileText className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Sincronizações</p>
                  <p className="text-3xl font-bold">{syncLogQuery.data?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs with Data */}
      {(hasCachedData || syncResult) && (
        <Card>
          <CardContent className="pt-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Resumo</TabsTrigger>
                <TabsTrigger value="condominios">Condomínios</TabsTrigger>
                <TabsTrigger value="ocorrencias">Ocorrências</TabsTrigger>
                <TabsTrigger value="logs">Logs</TabsTrigger>
              </TabsList>

              {/* Overview */}
              <TabsContent value="overview" className="mt-4">
                <div className="space-y-4">
                  {syncResult?.logs && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Resultado da Última Sincronização</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-[300px]">
                          <div className="space-y-1 font-mono text-sm">
                            {syncResult.logs.map((log: string, i: number) => (
                              <div
                                key={i}
                                className={`py-1 px-2 rounded ${
                                  log.includes("[OK]") ? "text-green-400 bg-green-500/5" :
                                  log.includes("[ERROR]") ? "text-red-400 bg-red-500/5" :
                                  log.includes("[WARN]") ? "text-amber-400 bg-amber-500/5" :
                                  "text-muted-foreground"
                                }`}
                              >
                                {log}
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  )}

                  {/* Sync History */}
                  {syncLogQuery.data && syncLogQuery.data.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Histórico de Sincronizações</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {syncLogQuery.data.map((log: any) => (
                            <div key={log.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                              <div className="flex items-center gap-2">
                                {log.status === 'success' ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-400" />
                                ) : (
                                  <AlertCircle className="h-4 w-4 text-red-400" />
                                )}
                                <span className="text-sm">
                                  {new Date(log.createdAt).toLocaleString('pt-PT')}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {log.totalItems && (
                                  <Badge variant="outline" className="text-xs">
                                    {log.totalItems} items
                                  </Badge>
                                )}
                                <Badge variant={log.status === 'success' ? 'default' : 'destructive'} className="text-xs">
                                  {log.status === 'success' ? 'Sucesso' : 'Erro'}
                                </Badge>
                                {log.duration && (
                                  <span className="text-xs text-muted-foreground">
                                    {(log.duration / 1000).toFixed(1)}s
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Condominiums List */}
              <TabsContent value="condominios" className="mt-4">
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {(cachedCondominios.data || []).map((condo: any) => (
                      <Card key={condo.id}>
                        <CardContent className="py-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">{condo.code}</Badge>
                                <h3 className="font-semibold">{condo.name}</h3>
                              </div>
                              {condo.vatNumber && (
                                <p className="text-sm text-muted-foreground">NIF: {condo.vatNumber}</p>
                              )}
                              {condo.address && (
                                <p className="text-sm text-muted-foreground">
                                  {condo.address}{condo.zipCode ? `, ${condo.zipCode}` : ''}{condo.city ? ` ${condo.city}` : ''}
                                </p>
                              )}
                            </div>
                            <Badge className={condo.isPremium ? "bg-amber-500/20 text-amber-400" : "bg-gray-500/20 text-gray-400"}>
                              {condo.isPremium ? "Premium" : "Standard"}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {(!cachedCondominios.data || cachedCondominios.data.length === 0) && (
                      <div className="text-center py-8 text-muted-foreground">
                        <Database className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>Nenhum condomínio sincronizado. Clique em "Sincronizar Agora".</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Occurrences List */}
              <TabsContent value="ocorrencias" className="mt-4">
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {(cachedOcorrencias.data || []).map((occ: any) => (
                      <Card key={occ.id}>
                        <CardContent className="py-4">
                          <div className="space-y-2">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold">{occ.subject}</h3>
                                <p className="text-sm text-muted-foreground line-clamp-2">{occ.description}</p>
                              </div>
                              <Badge variant="outline" className="text-xs shrink-0">
                                {occ.typeDescription || "Geral"}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              {occ.startDate && (
                                <span>Início: {new Date(occ.startDate).toLocaleDateString('pt-PT')}</span>
                              )}
                              {occ.closeDate && (
                                <span>Fecho: {new Date(occ.closeDate).toLocaleDateString('pt-PT')}</span>
                              )}
                              {occ.reportedBy && (
                                <span>Reportado por: {occ.reportedBy}</span>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {(!cachedOcorrencias.data || cachedOcorrencias.data.length === 0) && (
                      <div className="text-center py-8 text-muted-foreground">
                        <AlertTriangle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>Nenhuma ocorrência sincronizada. Clique em "Sincronizar Agora".</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Logs */}
              <TabsContent value="logs" className="mt-4">
                <ScrollArea className="h-[500px]">
                  {syncResult?.logs ? (
                    <div className="space-y-1 font-mono text-sm">
                      {syncResult.logs.map((log: string, i: number) => (
                        <div
                          key={i}
                          className={`py-1 px-2 rounded ${
                            log.includes("[OK]") ? "text-green-400 bg-green-500/5" :
                            log.includes("[ERROR]") ? "text-red-400 bg-red-500/5" :
                            log.includes("[WARN]") ? "text-amber-400 bg-amber-500/5" :
                            "text-muted-foreground"
                          }`}
                        >
                          {log}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>Execute uma sincronização para ver os logs.</p>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {syncResult && !syncResult.success && (
        <Alert className="border-red-500/30 bg-red-500/10">
          <AlertCircle className="h-4 w-4 text-red-400" />
          <AlertDescription className="text-red-300">
            <strong>Erro na sincronização:</strong> {syncResult.error}
            {syncResult.logs && (
              <details className="mt-2">
                <summary className="cursor-pointer text-sm">Ver logs detalhados</summary>
                <pre className="mt-2 text-xs whitespace-pre-wrap">
                  {syncResult.logs.join('\n')}
                </pre>
              </details>
            )}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
