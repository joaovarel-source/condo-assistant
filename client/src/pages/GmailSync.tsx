import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function GmailSync() {
  const [selectedCondominioId, setSelectedCondominioId] = useState<number | undefined>();
  const [isSyncing, setIsSyncing] = useState(false);

  const { data: gmailStatus } = trpc.gmail.getStatus.useQuery();
  const { data: condominios } = trpc.condominios.list.useQuery();
  const { data: comunicacoes } = trpc.comunicacoes.list.useQuery({ limit: 10 });

  const syncMutation = trpc.gmail.syncUnread.useMutation({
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
            <div>
              <label className="text-sm font-medium mb-2 block">
                Condomínio (opcional)
              </label>
              <select
                value={selectedCondominioId || ""}
                onChange={(e) =>
                  setSelectedCondominioId(e.target.value ? parseInt(e.target.value) : undefined)
                }
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">Todos os condomínios</option>
                {condominios?.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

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
                  <Mail className="mr-2 h-4 w-4" />
                  Sincronizar E-mails Não Lidos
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
        <CardContent className="space-y-3 text-sm">
          <p>
            A sincronização do Gmail permite que você:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>Leia automaticamente e-mails não lidos do seu Gmail</li>
            <li>Categorize e-mails usando IA (obras, quotas, reclamações, etc.)</li>
            <li>Extraia informações-chave de cada comunicação</li>
            <li>Organize tudo centralizado na plataforma</li>
            <li>Gere propostas de decisão baseadas nos e-mails</li>
          </ul>
          <p className="pt-2">
            Clique em "Sincronizar E-mails Não Lidos" para trazer os últimos e-mails do Gmail para
            a plataforma. A IA analisará automaticamente cada um.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
