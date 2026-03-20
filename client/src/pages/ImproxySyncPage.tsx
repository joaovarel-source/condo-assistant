import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Database, CheckCircle2, AlertCircle, Building2, AlertTriangle, FileText, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Streamdown } from "streamdown";

const syncSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

type SyncInput = z.infer<typeof syncSchema>;

export default function ImproxySyncPage() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const { register, handleSubmit, formState: { errors } } = useForm<SyncInput>({
    resolver: zodResolver(syncSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const syncMutation = trpc.improxy.sync.useMutation({
    onSuccess: (data) => {
      setSyncResult(data);
      if (data.success) {
        toast.success(`Sincronização concluída! ${data.summary?.totalCondominios || 0} condomínios e ${data.summary?.totalOcorrencias || 0} ocorrências sincronizados.`);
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

  const onSubmit = (data: SyncInput) => {
    setIsSyncing(true);
    setSyncResult(null);
    syncMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sincronização Improxy</h1>
          <p className="text-muted-foreground mt-2">
            Sincronize condomínios e ocorrências diretamente da API do Improxy
          </p>
        </div>
        {syncResult?.success && (
          <Badge variant="outline" className="text-green-600 border-green-600">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Sincronizado
          </Badge>
        )}
      </div>

      {/* Login Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Credenciais do Improxy
          </CardTitle>
          <CardDescription>
            Insira as suas credenciais do Improxy (admin1.improxy.com) para sincronizar os dados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Email</label>
                <Input
                  {...register("email")}
                  type="email"
                  placeholder="seu.email@gmail.com"
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Senha</label>
                <Input
                  {...register("password")}
                  type="password"
                  placeholder="A sua senha do Improxy"
                />
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>
                )}
              </div>
            </div>

            <Alert className="border-blue-500/30 bg-blue-500/10">
              <AlertCircle className="h-4 w-4 text-blue-400" />
              <AlertDescription className="text-blue-300">
                As credenciais são usadas apenas para autenticação na API do Improxy. Não são armazenadas permanentemente.
              </AlertDescription>
            </Alert>

            <Button
              type="submit"
              disabled={isSyncing}
              className="w-full"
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
                  Sincronizar Dados do Improxy
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Sync Results */}
      {syncResult?.success && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-blue-500/10">
                    <Building2 className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Condomínios</p>
                    <p className="text-3xl font-bold">{syncResult.summary?.totalCondominios || 0}</p>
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
                    <p className="text-3xl font-bold">{syncResult.summary?.totalOcorrencias || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-green-500/10">
                    <FileText className="h-6 w-6 text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tipos de Ocorrência</p>
                    <p className="text-3xl font-bold">{syncResult.summary?.totalOccurrenceTypes || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs with Data */}
          <Card>
            <CardContent className="pt-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Análise IA</TabsTrigger>
                  <TabsTrigger value="condominios">Condomínios</TabsTrigger>
                  <TabsTrigger value="ocorrencias">Ocorrências</TabsTrigger>
                  <TabsTrigger value="logs">Logs</TabsTrigger>
                </TabsList>

                {/* AI Analysis */}
                <TabsContent value="overview" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Análise Inteligente</CardTitle>
                      <CardDescription>Análise automática dos dados sincronizados</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="prose prose-invert max-w-none">
                        <Streamdown>{syncResult.analysis || "Análise não disponível"}</Streamdown>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Condominiums List */}
                <TabsContent value="condominios" className="mt-4">
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-2">
                      {syncResult.data?.condominios?.map((condo: any, i: number) => (
                        <Card key={condo.id || i}>
                          <CardContent className="py-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className="text-xs">{condo.code}</Badge>
                                  <h3 className="font-semibold">{condo.name}</h3>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  NIF: {condo.vatNumber}
                                </p>
                                {condo.address && (
                                  <p className="text-sm text-muted-foreground">
                                    {condo.address.address} {condo.address.boxNumber}, {condo.address.zipCode} {condo.address.zipLocation}
                                  </p>
                                )}
                                {condo.managers && condo.managers.length > 0 && (
                                  <p className="text-xs text-muted-foreground">
                                    Gestores: {condo.managers.map((m: any) => m.name).join(', ')}
                                  </p>
                                )}
                              </div>
                              <Badge className={condo.isPremiumCondominium ? "bg-amber-500/20 text-amber-400" : "bg-gray-500/20 text-gray-400"}>
                                {condo.isPremiumCondominium ? "Premium" : "Standard"}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                {/* Occurrences List */}
                <TabsContent value="ocorrencias" className="mt-4">
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-2">
                      {syncResult.data?.ocorrencias?.map((occ: any, i: number) => (
                        <Card key={occ.id || i}>
                          <CardContent className="py-4">
                            <div className="space-y-2">
                              <div className="flex items-start justify-between">
                                <div>
                                  <h3 className="font-semibold">{occ.subject}</h3>
                                  <p className="text-sm text-muted-foreground">{occ.description}</p>
                                </div>
                                <Badge className={occ.close_date ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                                  {occ.close_date ? "Fechada" : "Aberta"}
                                </Badge>
                              </div>
                              <div className="flex gap-4 text-xs text-muted-foreground">
                                <span>Tipo: {occ.type_description || "N/A"}</span>
                                <span>Início: {occ.start_date ? new Date(occ.start_date).toLocaleDateString('pt-PT') : "N/A"}</span>
                                {occ.reported_by && occ.reported_by.length > 0 && (
                                  <span>Reportado por: {occ.reported_by.map((r: any) => r.name).join(', ')}</span>
                                )}
                                <span>Condomínio ID: {occ.condominium_id}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {(!syncResult.data?.ocorrencias || syncResult.data.ocorrencias.length === 0) && (
                        <p className="text-center text-muted-foreground py-8">Nenhuma ocorrência encontrada</p>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                {/* Logs */}
                <TabsContent value="logs" className="mt-4">
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-1 font-mono text-xs">
                      {syncResult.logs?.map((log: any, i: number) => (
                        <div
                          key={i}
                          className={`p-2 rounded ${
                            log.status === 'error' ? 'bg-red-500/10 text-red-400' :
                            log.status === 'warning' ? 'bg-amber-500/10 text-amber-400' :
                            'bg-green-500/10 text-green-400'
                          }`}
                        >
                          [{log.timestamp}] [{log.action}] {log.status.toUpperCase()}: {log.message}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </>
      )}

      {/* Error Result */}
      {syncResult && !syncResult.success && (
        <Card>
          <CardContent className="pt-6">
            <Alert className="border-red-500/30 bg-red-500/10">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-300">
                {syncResult.error || "Erro desconhecido durante a sincronização"}
              </AlertDescription>
            </Alert>
            {syncResult.logs && syncResult.logs.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-medium mb-2">Logs de Diagnóstico:</h3>
                <ScrollArea className="h-[200px]">
                  <div className="space-y-1 font-mono text-xs">
                    {syncResult.logs.map((log: any, i: number) => (
                      <div
                        key={i}
                        className={`p-2 rounded ${
                          log.status === 'error' ? 'bg-red-500/10 text-red-400' :
                          log.status === 'warning' ? 'bg-amber-500/10 text-amber-400' :
                          'bg-green-500/10 text-green-400'
                        }`}
                      >
                        [{log.action}] {log.status.toUpperCase()}: {log.message}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* How It Works */}
      {!syncResult && (
        <Card>
          <CardHeader>
            <CardTitle>Como Funciona</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              A sincronização do Improxy utiliza a <strong className="text-foreground">API REST oficial</strong> do Improxy
              para extrair dados de forma segura e eficiente. O processo segue 4 passos:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg space-y-2">
                <h4 className="font-medium text-foreground">1. Autenticação</h4>
                <p>Login seguro no Improxy com as suas credenciais para obter token de acesso à API.</p>
              </div>
              <div className="p-4 border rounded-lg space-y-2">
                <h4 className="font-medium text-foreground">2. Extração de Dados</h4>
                <p>Obtém lista completa de condomínios, detalhes e ocorrências via API REST.</p>
              </div>
              <div className="p-4 border rounded-lg space-y-2">
                <h4 className="font-medium text-foreground">3. Análise Inteligente</h4>
                <p>IA analisa os dados e identifica problemas urgentes, padrões e recomendações.</p>
              </div>
              <div className="p-4 border rounded-lg space-y-2">
                <h4 className="font-medium text-foreground">4. Apresentação</h4>
                <p>Dados organizados por condomínio, ocorrência e tipo, com análise executiva.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
