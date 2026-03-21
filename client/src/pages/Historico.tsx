import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Clock, CheckCircle2, FileText, Download } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { exportToCsv } from "@/lib/exportCsv";

type ActionType = "entrada_dados" | "analise_externa" | "instrucao_execucao" | "execucao" | "registo";

interface HistoricoEntry {
  id: string;
  timestamp: number;
  tipo: ActionType;
  condominio: string;
  assunto: string;
  descricao: string;
  usuario: string;
  status: "pendente" | "concluido" | "erro";
  detalhes: Record<string, any>;
}

export default function Historico() {
  const [filtroTipo, setFiltroTipo] = useState<ActionType | "">("");
  const [filtroCondominio, setFiltroCondominio] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<"" | "pendente" | "concluido" | "erro">("");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: condominios } = trpc.condominios.list.useQuery();

  // Mock data - em produção seria vindo do backend
  const mockHistorico: HistoricoEntry[] = [
    {
      id: "1",
      timestamp: Date.now() - 3600000,
      tipo: "entrada_dados",
      condominio: "Edifício Sol",
      assunto: "Reclamação sobre ruído",
      descricao: "Email recebido de residente sobre ruído noturno",
      usuario: "João Silva",
      status: "concluido",
      detalhes: {
        fracao: "Apto 42",
        nomes: ["Maria Santos"],
        datas: ["2024-03-21"],
      },
    },
    {
      id: "2",
      timestamp: Date.now() - 7200000,
      tipo: "instrucao_execucao",
      condominio: "Edifício Sol",
      assunto: "Criar ocorrência",
      descricao: "Instrução: Criar ocorrência tipo reclamacao com urgência media",
      usuario: "Sistema",
      status: "concluido",
      detalhes: {
        acao: "criar_ocorrencia",
        tipo: "reclamacao",
        urgencia: "media",
      },
    },
    {
      id: "3",
      timestamp: Date.now() - 10800000,
      tipo: "execucao",
      condominio: "Edifício Sol",
      assunto: "Ocorrência criada",
      descricao: "Ocorrência #1245 criada com sucesso",
      usuario: "Sistema",
      status: "concluido",
      detalhes: {
        ocorrenciaId: 1245,
        tipo: "reclamacao",
        status: "aberta",
      },
    },
  ];

  const historicoFiltrado = mockHistorico.filter(entry => {
    const matchTipo = !filtroTipo || entry.tipo === filtroTipo;
    const matchCondominio = !filtroCondominio || entry.condominio === filtroCondominio;
    const matchStatus = !filtroStatus || entry.status === filtroStatus;
    const matchSearch = !searchTerm || 
      entry.assunto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.descricao.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchTipo && matchCondominio && matchStatus && matchSearch;
  });

  const handleExport = () => {
    const data = historicoFiltrado.map(entry => ({
      "Data/Hora": new Date(entry.timestamp).toLocaleString("pt-PT"),
      "Tipo": entry.tipo,
      "Condomínio": entry.condominio,
      "Assunto": entry.assunto,
      "Status": entry.status,
      "Utilizador": entry.usuario,
    }));
    exportToCsv("historico", data);
    toast.success("Histórico exportado com sucesso");
  };

  const getActionIcon = (tipo: ActionType) => {
    switch (tipo) {
      case "entrada_dados":
        return "📥";
      case "analise_externa":
        return "🔍";
      case "instrucao_execucao":
        return "📋";
      case "execucao":
        return "✅";
      case "registo":
        return "📝";
      default:
        return "•";
    }
  };

  const getActionLabel = (tipo: ActionType) => {
    const labels: Record<ActionType, string> = {
      entrada_dados: "Entrada de Dados",
      analise_externa: "Análise Externa",
      instrucao_execucao: "Instrução de Execução",
      execucao: "Execução",
      registo: "Registo",
    };
    return labels[tipo];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "concluido":
        return "bg-green-100 text-green-800";
      case "pendente":
        return "bg-yellow-100 text-yellow-800";
      case "erro":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Histórico</h1>
        <p className="text-muted-foreground mt-2">
          Rastreabilidade completa de todas as ações e decisões
        </p>
      </div>

      {/* Alert */}
      <Alert className="border-blue-200 bg-blue-50">
        <Clock className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>Auditoria Completa:</strong> Cada ação é registada com timestamp, utilizador, e detalhes completos. Nunca há automação de decisões.
        </AlertDescription>
      </Alert>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Busca */}
            <div>
              <label className="text-sm font-medium mb-2 block">Buscar</label>
              <Input
                placeholder="Assunto ou descrição"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Tipo */}
            <div>
              <label className="text-sm font-medium mb-2 block">Tipo de Ação</label>
              <Select value={filtroTipo} onValueChange={(v) => setFiltroTipo(v as ActionType | "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos</SelectItem>
                  <SelectItem value="entrada_dados">Entrada de Dados</SelectItem>
                  <SelectItem value="analise_externa">Análise Externa</SelectItem>
                  <SelectItem value="instrucao_execucao">Instrução de Execução</SelectItem>
                  <SelectItem value="execucao">Execução</SelectItem>
                  <SelectItem value="registo">Registo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Condomínio */}
            <div>
              <label className="text-sm font-medium mb-2 block">Condomínio</label>
              <Select value={filtroCondominio} onValueChange={setFiltroCondominio}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos</SelectItem>
                  {condominios?.map(c => (
                    <SelectItem key={c.id} value={c.nome || `condo-${c.id}`}>
                      {c.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select value={filtroStatus} onValueChange={(v) => setFiltroStatus(v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos</SelectItem>
                  <SelectItem value="concluido">Concluído</SelectItem>
                  <SelectItem value="pendente">Pendente</SelectItem>
                  <SelectItem value="erro">Erro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => {
              setFiltroTipo("");
              setFiltroCondominio("");
              setFiltroStatus("");
              setSearchTerm("");
            }}>
              Limpar Filtros
            </Button>
            <Button onClick={handleExport} className="ml-auto">
              <Download className="mr-2 h-4 w-4" />
              Exportar CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Histórico */}
      <Card>
        <CardHeader>
          <CardTitle>
            {historicoFiltrado.length} Registos
          </CardTitle>
          <CardDescription>
            Últimas ações e decisões
          </CardDescription>
        </CardHeader>
        <CardContent>
          {historicoFiltrado.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Nenhum registo encontrado</p>
            </div>
          ) : (
            <div className="space-y-4">
              {historicoFiltrado.map((entry) => (
                <div
                  key={entry.id}
                  className="border rounded-lg p-4 space-y-3 hover:bg-accent/50 transition-colors"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="text-2xl mt-1">{getActionIcon(entry.tipo)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold">{entry.assunto}</h3>
                          <Badge variant="secondary">{getActionLabel(entry.tipo)}</Badge>
                          <Badge className={getStatusColor(entry.status)}>
                            {entry.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {entry.condominio}
                        </p>
                      </div>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleString("pt-PT")}
                    </div>
                  </div>

                  {/* Descrição */}
                  <p className="text-sm text-muted-foreground">
                    {entry.descricao}
                  </p>

                  {/* Detalhes */}
                  {Object.keys(entry.detalhes).length > 0 && (
                    <div className="bg-muted p-3 rounded text-xs font-mono space-y-1">
                      {Object.entries(entry.detalhes).map(([key, value]) => (
                        <div key={key}>
                          <span className="text-muted-foreground">{key}:</span> {JSON.stringify(value)}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                    <span>Por: {entry.usuario}</span>
                    <span>ID: {entry.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-500/10">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Concluídas</p>
                <p className="text-2xl font-bold">
                  {historicoFiltrado.filter(e => e.status === "concluido").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-yellow-500/10">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pendentes</p>
                <p className="text-2xl font-bold">
                  {historicoFiltrado.filter(e => e.status === "pendente").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-red-500/10">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Erros</p>
                <p className="text-2xl font-bold">
                  {historicoFiltrado.filter(e => e.status === "erro").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">
                  {historicoFiltrado.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
