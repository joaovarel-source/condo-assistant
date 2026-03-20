import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, XCircle, AlertCircle, Clock, Zap, TrendingUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface Proposta {
  id: string;
  condominioNome: string;
  acaoRecomendada: string;
  prioridade: "baixa" | "media" | "alta" | "critica";
  prazoSugerido: number;
  proximosPassos: string[];
  riscos: string[];
  notas: string;
  status: "pendente" | "aceita" | "rejeitada" | "em_progresso";
  dataProposicao: Date;
  dataDecisao?: Date;
}

const mockPropostas: Proposta[] = [
  {
    id: "1",
    condominioNome: "Condomínio Central",
    acaoRecomendada: "Reparação urgente do telhado - infiltrações detetadas",
    prioridade: "critica",
    prazoSugerido: 2,
    proximosPassos: [
      "Contactar 3 orçamentistas",
      "Comparar propostas",
      "Apresentar em assembleia",
      "Executar reparação",
    ],
    riscos: [
      "Danos estruturais se não agir rapidamente",
      "Custos podem aumentar com o tempo",
    ],
    notas: "Recebido e-mail de condómino sobre infiltrações. Histórico mostra 2 reclamações anteriores.",
    status: "pendente",
    dataProposicao: new Date(),
  },
  {
    id: "2",
    condominioNome: "Residencial Park",
    acaoRecomendada: "Implementar sistema de cobrança automática de quotas",
    prioridade: "alta",
    prazoSugerido: 30,
    proximosPassos: [
      "Apresentar proposta ao condomínio",
      "Obter aprovação em assembleia",
      "Configurar sistema de pagamento",
      "Comunicar aos condóminos",
    ],
    riscos: ["Resistência de alguns condóminos", "Custos de implementação"],
    notas: "3 quotas em atraso. Proposta reduzirá atrasos futuros.",
    status: "aceita",
    dataProposicao: new Date(Date.now() - 86400000),
    dataDecisao: new Date(Date.now() - 43200000),
  },
  {
    id: "3",
    condominioNome: "Vila Harmonia",
    acaoRecomendada: "Renovação de pintura exterior - prevenção de deterioração",
    prioridade: "media",
    prazoSugerido: 90,
    proximosPassos: [
      "Solicitar orçamentos",
      "Agendar inspeção",
      "Apresentar em assembleia",
    ],
    riscos: ["Custos elevados", "Inconveniente durante execução"],
    notas: "Edifício com 15 anos. Pintura anterior foi há 8 anos.",
    status: "pendente",
    dataProposicao: new Date(Date.now() - 172800000),
  },
];

export default function PropostasDecisao() {
  const [selectedProposta, setSelectedProposta] = useState<Proposta | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("pendente");

  const handleAceitar = (id: string) => {
    toast.success("Proposta aceita! Próximos passos foram registados.");
  };

  const handleRejeitar = (id: string) => {
    toast.info("Proposta rejeitada. Motivo registado no histórico.");
  };

  const handleEditar = (id: string) => {
    toast.info("Modo de edição ativado para esta proposta.");
  };

  const getPrioridadeColor = (prioridade: string) => {
    switch (prioridade) {
      case "critica":
        return "destructive";
      case "alta":
        return "secondary";
      case "media":
        return "default";
      case "baixa":
        return "outline";
      default:
        return "default";
    }
  };

  const getPrioridadeIcon = (prioridade: string) => {
    switch (prioridade) {
      case "critica":
        return <AlertCircle className="h-4 w-4" />;
      case "alta":
        return <Zap className="h-4 w-4" />;
      case "media":
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const filteredPropostas = mockPropostas.filter(
    (p) => filterStatus === "todas" || p.status === filterStatus
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Propostas de Decisão</h1>
          <p className="text-muted-foreground mt-2">
            Revise e valide as propostas de ação geradas pela IA
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Propostas Pendentes</p>
          <p className="text-3xl font-bold text-destructive">
            {mockPropostas.filter((p) => p.status === "pendente").length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pendente" onValueChange={setFilterStatus}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pendente">
            Pendentes ({mockPropostas.filter((p) => p.status === "pendente").length})
          </TabsTrigger>
          <TabsTrigger value="aceita">
            Aceitas ({mockPropostas.filter((p) => p.status === "aceita").length})
          </TabsTrigger>
          <TabsTrigger value="rejeitada">
            Rejeitadas ({mockPropostas.filter((p) => p.status === "rejeitada").length})
          </TabsTrigger>
          <TabsTrigger value="todas">Todas</TabsTrigger>
        </TabsList>

        <TabsContent value={filterStatus} className="space-y-4">
          {filteredPropostas.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  Nenhuma proposta encontrada nesta categoria
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredPropostas.map((proposta) => (
                <Card
                  key={proposta.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedProposta?.id === proposta.id ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => setSelectedProposta(proposta)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">
                            {proposta.acaoRecomendada}
                          </h3>
                          <Badge variant={getPrioridadeColor(proposta.prioridade)}>
                            {getPrioridadeIcon(proposta.prioridade)}
                            <span className="ml-1">{proposta.prioridade}</span>
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {proposta.condominioNome}
                        </p>
                      </div>
                      <div className="text-right">
                        {proposta.status === "aceita" && (
                          <CheckCircle2 className="h-6 w-6 text-green-600" />
                        )}
                        {proposta.status === "rejeitada" && (
                          <XCircle className="h-6 w-6 text-red-600" />
                        )}
                        {proposta.status === "pendente" && (
                          <Clock className="h-6 w-6 text-yellow-600" />
                        )}
                      </div>
                    </div>
                  </CardHeader>

                  {selectedProposta?.id === proposta.id && (
                    <CardContent className="space-y-4 border-t pt-4">
                      {/* Notas */}
                      <div>
                        <h4 className="font-medium mb-2">Contexto</h4>
                        <p className="text-sm text-muted-foreground">{proposta.notas}</p>
                      </div>

                      {/* Próximos Passos */}
                      <div>
                        <h4 className="font-medium mb-2">Próximos Passos</h4>
                        <ol className="list-decimal list-inside space-y-1 text-sm">
                          {proposta.proximosPassos.map((passo, idx) => (
                            <li key={idx} className="text-muted-foreground">
                              {passo}
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Riscos */}
                      {proposta.riscos.length > 0 && (
                        <Alert className="border-yellow-200 bg-yellow-50">
                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                          <AlertDescription className="text-yellow-800">
                            <strong>Riscos a considerar:</strong>
                            <ul className="list-disc list-inside mt-2">
                              {proposta.riscos.map((risco, idx) => (
                                <li key={idx}>{risco}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}

                      {/* Prazo */}
                      <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-800">
                          <strong>Prazo Sugerido:</strong> {proposta.prazoSugerido} dias
                        </p>
                      </div>

                      {/* Ações */}
                      {proposta.status === "pendente" && (
                        <div className="flex gap-2 pt-4 border-t">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => handleAceitar(proposta.id)}
                          >
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Aceitar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() => handleEditar(proposta.id)}
                          >
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="flex-1"
                            onClick={() => handleRejeitar(proposta.id)}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Rejeitar
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Como Funciona</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            As propostas de decisão são geradas automaticamente pela IA com base em:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>Análise de e-mails recebidos</li>
            <li>Dados históricos de cada condomínio</li>
            <li>Padrões de ocorrências anteriores</li>
            <li>Prazos e prioridades recomendadas</li>
          </ul>
          <p className="pt-2">
            <strong>Importante:</strong> Você mantém sempre o controlo total. Todas as propostas
            requerem sua validação antes de qualquer ação ser executada.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
