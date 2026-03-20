import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Loader2, Database, CheckCircle2, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const syncSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

type SyncInput = z.infer<typeof syncSchema>;

export default function ImproxySyncPage() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<SyncInput>({
    resolver: zodResolver(syncSchema),
  });

  const syncMutation = trpc.improxy.sync.useMutation({
    onSuccess: (data) => {
      setSyncResult(data);
      toast.success(data.success ? 'Sincronização bem-sucedida!' : `Erro: ${data.error}`);
      setIsSyncing(false);
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
      setIsSyncing(false);
    },
  });

  const onSubmit = (data: SyncInput) => {
    setIsSyncing(true);
    syncMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sincronização Improxy</h1>
          <p className="text-muted-foreground mt-2">
            Sincronize dados de condomínios, frações e ocorrências do Improxy
          </p>
        </div>
      </div>

      {/* Sync Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Credenciais do Improxy
          </CardTitle>
          <CardDescription>
            Insira suas credenciais para sincronizar os dados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Email</label>
              <Input
                {...register("email")}
                type="email"
                placeholder="seu.email@improxy.com"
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
                placeholder="Sua senha"
              />
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>
              )}
            </div>

            <Alert className="border-blue-200 bg-blue-50">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                Suas credenciais são usadas apenas para sincronizar dados e não são armazenadas.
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
                  Sincronizando...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Sincronizar Dados
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Sync Results */}
      {syncResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Sincronização Concluída
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {syncResult.message}
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Condomínios</p>
                <p className="text-2xl font-bold">{syncResult.data?.condominios?.length || 0}</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Frações</p>
                <p className="text-2xl font-bold">{syncResult.data?.fracoes?.length || 0}</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Ocorrências</p>
                <p className="text-2xl font-bold">{syncResult.data?.ocorrencias?.length || 0}</p>
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <h3 className="font-medium">Próximos Passos:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Os dados foram sincronizados com sucesso</li>
                <li>Aceda à página de Comunicações para ver os e-mails sincronizados</li>
                <li>Use o Dashboard para ver uma visão geral de todos os condomínios</li>
                <li>Verifique as Propostas de Decisão para sugestões de ações</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Information Card */}
      <Card>
        <CardHeader>
          <CardTitle>Como Funciona</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            A sincronização do Improxy permite que você:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>Importe todos os seus condomínios do Improxy</li>
            <li>Sincronize as frações/apartamentos de cada condomínio</li>
            <li>Traga as ocorrências e avisos pendentes</li>
            <li>Cruze automaticamente com os e-mails do Gmail</li>
            <li>Gere propostas de decisão baseadas em padrões</li>
          </ul>
          <p className="pt-2">
            Clique em "Sincronizar Dados" para começar. O processo pode levar alguns minutos dependendo da quantidade de dados.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
