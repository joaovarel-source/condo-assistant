import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mail, Plus, Archive, Eye, Download } from "lucide-react";
import { exportToCsv } from "@/lib/exportCsv";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Comunicacoes() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("");
  const [, setLocation] = useLocation();

  const { data: comunicacoes, isLoading } = trpc.comunicacoes.list.useQuery({
    limit: 100,
  });

  const updateStatusMutation = trpc.comunicacoes.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status atualizado com sucesso");
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  const getUrgencyColor = (urgency: string | null) => {
    switch (urgency) {
      case "critica":
        return "bg-red-100 text-red-800";
      case "alta":
        return "bg-orange-100 text-orange-800";
      case "media":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-green-100 text-green-800";
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "nao_lido":
        return "bg-blue-100 text-blue-800";
      case "lido":
        return "bg-gray-100 text-gray-800";
      case "respondido":
        return "bg-green-100 text-green-800";
      case "arquivado":
        return "bg-slate-100 text-slate-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredComunicacoes = comunicacoes?.filter(com => {
    const matchesSearch = com.assunto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      com.remetente?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || statusFilter === 'all' || com.status === statusFilter;
    const matchesUrgency = !urgencyFilter || urgencyFilter === 'all' || com.urgencia === urgencyFilter;
    return matchesSearch && matchesStatus && matchesUrgency;
  }) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Comunicações</h1>
          <p className="text-muted-foreground mt-2">
            Gerencie e-mails e comunicações com condóminos
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => {
            if (filteredComunicacoes.length === 0) { toast.info("Sem dados para exportar"); return; }
            exportToCsv("comunicacoes", filteredComunicacoes.map(c => ({
              Assunto: c.assunto, Remetente: c.remetente || '', Destinatario: c.destinatario || '',
              Tipo: c.tipo || '', Urgencia: c.urgencia || '', Status: c.status || '',
              Data: c.dataRecepcao ? new Date(c.dataRecepcao).toLocaleDateString('pt-PT') : '',
            })));
            toast.success("CSV exportado com sucesso");
          }}>
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
          <Button onClick={() => setLocation('/gmail-sync')}>
            <Plus className="mr-2 h-4 w-4" />
            Importar
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Pesquisar</label>
              <Input
                placeholder="Assunto, remetente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="nao_lido">Não Lido</SelectItem>
                  <SelectItem value="lido">Lido</SelectItem>
                  <SelectItem value="respondido">Respondido</SelectItem>
                  <SelectItem value="arquivado">Arquivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Urgência</label>
              <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as urgências" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="critica">Crítica</SelectItem>
                  <SelectItem value="alta">Alta</SelectItem>
                  <SelectItem value="media">Média</SelectItem>
                  <SelectItem value="baixa">Baixa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comunicações List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {filteredComunicacoes.length} Comunicações
          </CardTitle>
          <CardDescription>
            {statusFilter && `Filtrado por: ${statusFilter}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredComunicacoes.length > 0 ? (
            <div className="space-y-2">
              {filteredComunicacoes.map(com => (
                <div
                  key={com.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <p className="font-medium text-sm truncate">{com.assunto}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      De: {com.remetente || "Desconhecido"} •{" "}
                      {com.dataRecepcao
                        ? new Date(com.dataRecepcao).toLocaleDateString("pt-PT")
                        : "Data desconhecida"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                    <Badge className={`text-xs ${getUrgencyColor(com.urgencia)}`}>
                      {com.urgencia || "media"}
                    </Badge>
                    <Badge className={`text-xs ${getStatusColor(com.status)}`}>
                      {com.status === "nao_lido" ? "Não Lido" : com.status}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (com.status !== "lido") {
                            updateStatusMutation.mutate({
                              id: com.id,
                              status: "lido",
                            });
                          }
                        }}
                        disabled={com.status === "lido"}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (com.status !== "arquivado") {
                            updateStatusMutation.mutate({
                              id: com.id,
                              status: "arquivado",
                            });
                          }
                        }}
                        disabled={com.status === "arquivado"}
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhuma comunicação encontrada
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
