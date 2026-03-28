import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RefreshCw, Search, CheckCircle, AlertCircle } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function LogsSincronizacao() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: logs, isLoading } = trpc.syncLog.list.useQuery({});

  const filteredLogs = logs?.filter((l: any) =>
    l.provider?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.status?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getStatusIcon = (status: string) => {
    if (status === "success") return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (status === "error") return <AlertCircle className="h-4 w-4 text-red-600" />;
    return <RefreshCw className="h-4 w-4 text-blue-600" />;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success": return "bg-green-100 text-green-800";
      case "error": return "bg-red-100 text-red-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Logs de Sincronização</h1>
          <p className="text-muted-foreground mt-2">Histórico de sincronizações com sistemas externos</p>
        </div>
        <Button><RefreshCw className="h-4 w-4 mr-2" />Sincronizar Agora</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Pesquisar por fornecedor ou estado..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1" />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground">Carregando logs...</p></CardContent></Card>
      ) : filteredLogs.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground text-center">Nenhum log de sincronização encontrado</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {filteredLogs.map((log: any) => (
            <Card key={log.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      <CardTitle className="text-lg">{log.provider?.toUpperCase()}</CardTitle>
                    </div>
                    <CardDescription>
                      {log.totalItems} itens {log.newItems ? `(${log.newItems} novos)` : ''}
                    </CardDescription>
                  </div>
                  <span className={`inline-block px-2 py-1 text-xs rounded ${getStatusColor(log.status)}`}>
                    {log.status?.toUpperCase()}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {log.createdAt && <p className="text-sm text-muted-foreground"><strong>Data:</strong> {new Date(log.createdAt).toLocaleString('pt-PT')}</p>}
                {log.duration && <p className="text-sm text-muted-foreground"><strong>Duração:</strong> {log.duration}ms</p>}
                {log.errorMessage && <p className="text-sm text-red-600"><strong>Erro:</strong> {log.errorMessage}</p>}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1">Ver Detalhe</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
