import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  AlertCircle,
  CheckSquare,
  Lightbulb,
  Plus,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const { data: condominios, isLoading: condLoading } = trpc.condominios.list.useQuery();
  const { data: ocorrencias, isLoading: occLoading } = trpc.ocorrencias.list.useQuery({
    limit: 5,
  });
  const { data: tarefas, isLoading: taskLoading } = trpc.tarefas.list.useQuery({
    limit: 5,
  });
  const { data: propostas, isLoading: propLoading } = trpc.propostasDecisao.list.useQuery({
    limit: 3,
  });

  const getUrgencyColor = (urgency: string) => {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "aberta":
        return "bg-blue-100 text-blue-800";
      case "em_progresso":
        return "bg-purple-100 text-purple-800";
      case "resolvida":
      case "concluida":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Bem-vindo, {user?.name?.split(" ")[0]}!
          </h1>
          <p className="text-muted-foreground mt-2">
            Aqui está um resumo da sua gestão de condomínios
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Condomínios</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {condLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <div className="text-2xl font-bold">{condominios?.length || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Propriedades geridas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ocorrências Abertas</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {occLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <div className="text-2xl font-bold">{ocorrencias?.length || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Pendentes de resolução</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tarefas</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {taskLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <div className="text-2xl font-bold">{tarefas?.length || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Ações a realizar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Propostas</CardTitle>
            <Lightbulb className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {propLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <div className="text-2xl font-bold">{propostas?.length || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Pendentes de validação</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ocorrências Recentes */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Ocorrências Recentes</CardTitle>
              <CardDescription>Problemas abertos que precisam de atenção</CardDescription>
            </div>
            <Link href="/ocorrencias">
              <Button variant="ghost" size="sm">
                Ver Tudo <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {occLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : ocorrencias && ocorrencias.length > 0 ? (
              <div className="space-y-3">
                {ocorrencias.map(occ => (
                  <div key={occ.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{occ.titulo}</p>
                      <p className="text-xs text-muted-foreground">{occ.descricao?.substring(0, 50) || "Sem descrição"}...</p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Badge className={`text-xs ${getUrgencyColor(occ.urgencia || "media")}`}>
                        {occ.urgencia || "media"}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {occ.tipo || "outro"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nenhuma ocorrência aberta. Excelente trabalho!
              </p>
            )}
          </CardContent>
        </Card>

        {/* Propostas de Decisão */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Propostas IA</CardTitle>
              <CardDescription>Sugestões pendentes</CardDescription>
            </div>
            <Link href="/propostas">
              <Button variant="ghost" size="sm">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {propLoading ? (
              <div className="space-y-3">
                {[1, 2].map(i => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : propostas && propostas.length > 0 ? (
              <div className="space-y-3">
                {propostas.map(prop => (
                  <div key={prop.id} className="p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                    <p className="font-medium text-sm">{prop.titulo}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {prop.proposta}
                    </p>
                    <Badge variant="outline" className="text-xs mt-2">
                      {prop.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nenhuma proposta pendente
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tarefas Próximas */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Tarefas Próximas</CardTitle>
            <CardDescription>Ações com prazos mais próximos</CardDescription>
          </div>
          <Link href="/tarefas">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Tarefa
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {taskLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : tarefas && tarefas.length > 0 ? (
            <div className="space-y-3">
              {tarefas.map(tarefa => (
                <div key={tarefa.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{tarefa.titulo}</p>
                    {tarefa.dataVencimento && (
                      <p className="text-xs text-muted-foreground">
                        Vencimento: {new Date(tarefa.dataVencimento).toLocaleDateString("pt-PT")}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Badge className={`text-xs ${getUrgencyColor(tarefa.prioridade || "media")}`}>
                      {tarefa.prioridade || "media"}
                    </Badge>
                    <Badge className={`text-xs ${getStatusColor(tarefa.status || "aberta")}`}>
                      {tarefa.status || "aberta"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhuma tarefa pendente. Parabéns!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
