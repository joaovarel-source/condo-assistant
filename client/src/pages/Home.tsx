import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, Cell,
  AreaChart, Area,
  ResponsiveContainer,
} from "recharts";
import {
  Building2,
  AlertCircle,
  CheckSquare,
  Lightbulb,
  Plus,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  Bot,
} from "lucide-react";
import { Link } from "wouter";

const URGENCY_COLORS: Record<string, string> = {
  baixa: "oklch(0.723 0.15 149.58)",
  media: "oklch(0.795 0.184 86.05)",
  alta: "oklch(0.705 0.213 47.6)",
  critica: "oklch(0.637 0.237 25.34)",
};

const TYPE_COLORS: Record<string, string> = {
  obra: "oklch(0.623 0.214 259.1)",
  quota: "oklch(0.723 0.15 149.58)",
  reclamacao: "oklch(0.637 0.237 25.34)",
  fornecedor: "oklch(0.705 0.213 47.6)",
  assembleia: "oklch(0.7 0.15 200)",
  outro: "oklch(0.6 0.05 260)",
};

const STATUS_COLORS: Record<string, string> = {
  aberta: "oklch(0.623 0.214 259.1)",
  em_progresso: "oklch(0.627 0.265 303.9)",
  concluida: "oklch(0.723 0.15 149.58)",
  cancelada: "oklch(0.6 0.05 260)",
  nao_lido: "oklch(0.637 0.237 25.34)",
  lido: "oklch(0.623 0.214 259.1)",
  respondido: "oklch(0.723 0.15 149.58)",
  arquivado: "oklch(0.6 0.05 260)",
};

const monthlyChartConfig: ChartConfig = {
  total: { label: "Comunicacoes", color: "oklch(0.623 0.214 259.1)" },
};

const urgencyChartConfig: ChartConfig = {
  baixa: { label: "Baixa", color: URGENCY_COLORS.baixa },
  media: { label: "Media", color: URGENCY_COLORS.media },
  alta: { label: "Alta", color: URGENCY_COLORS.alta },
  critica: { label: "Critica", color: URGENCY_COLORS.critica },
};

const typeChartConfig: ChartConfig = {
  obra: { label: "Obra", color: TYPE_COLORS.obra },
  quota: { label: "Quota", color: TYPE_COLORS.quota },
  reclamacao: { label: "Reclamacao", color: TYPE_COLORS.reclamacao },
  fornecedor: { label: "Fornecedor", color: TYPE_COLORS.fornecedor },
  assembleia: { label: "Assembleia", color: TYPE_COLORS.assembleia },
  outro: { label: "Outro", color: TYPE_COLORS.outro },
};

const taskStatusConfig: ChartConfig = {
  aberta: { label: "Aberta", color: STATUS_COLORS.aberta },
  em_progresso: { label: "Em Progresso", color: STATUS_COLORS.em_progresso },
  concluida: { label: "Concluida", color: STATUS_COLORS.concluida },
  cancelada: { label: "Cancelada", color: STATUS_COLORS.cancelada },
};

export default function Home() {
  const { user } = useAuth();
  const { data: condominios, isLoading: condLoading } = trpc.condominios.list.useQuery();
  const { data: ocorrencias, isLoading: occLoading } = trpc.ocorrencias.list.useQuery({ limit: 5 });
  const { data: tarefas, isLoading: taskLoading } = trpc.tarefas.list.useQuery({ limit: 5 });
  const { data: propostas, isLoading: propLoading } = trpc.propostasDecisao.list.useQuery({ limit: 3 });
  const { data: stats, isLoading: statsLoading } = trpc.exportar.dashboardStats.useQuery();

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "critica": return "bg-red-100 text-red-800";
      case "alta": return "bg-orange-100 text-orange-800";
      case "media": return "bg-yellow-100 text-yellow-800";
      default: return "bg-green-100 text-green-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "aberta": return "bg-blue-100 text-blue-800";
      case "em_progresso": return "bg-purple-100 text-purple-800";
      case "resolvida": case "concluida": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Bem-vindo, {user?.name?.split(" ")[0]}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Aqui esta um resumo da sua gestao de condominios
          </p>
        </div>
        <Link href="/assistente">
          <Button variant="outline" className="gap-2">
            <Bot className="h-4 w-4" />
            Assistente IA
          </Button>
        </Link>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Condominios</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {condLoading ? <Skeleton className="h-8 w-12" /> : (
              <div className="text-2xl font-bold">{condominios?.length || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Propriedades geridas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ocorrencias</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-12" /> : (
              <div className="text-2xl font-bold">{stats?.totals.ocorrenciasAbertas || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Abertas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comunicacoes</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-12" /> : (
              <div className="text-2xl font-bold">{stats?.totals.comunicacoesNaoLidas || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Nao lidas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tarefas</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-12" /> : (
              <div className="text-2xl font-bold">{stats?.totals.tarefasPendentes || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Pendentes</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Communications Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Comunicacoes por Mes
            </CardTitle>
            <CardDescription>Ultimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-[200px] w-full" />
            ) : stats?.monthlyComms && stats.monthlyComms.length > 0 ? (
              <ChartContainer config={monthlyChartConfig} className="h-[200px] w-full">
                <AreaChart data={stats.monthlyComms} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" tick={{ fontSize: 11 }} />
                  <YAxis className="text-xs" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <defs>
                    <linearGradient id="fillComms" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-total)" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="var(--color-total)" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="var(--color-total)"
                    fill="url(#fillComms)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">
                Sem dados de comunicacoes ainda
              </p>
            )}
          </CardContent>
        </Card>

        {/* Occurrences by Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Ocorrencias por Tipo
            </CardTitle>
            <CardDescription>Distribuicao por categoria</CardDescription>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-[200px] w-full" />
            ) : stats?.occByType && stats.occByType.length > 0 ? (
              <ChartContainer config={typeChartConfig} className="h-[200px] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={stats.occByType}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                  >
                    {stats.occByType.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={TYPE_COLORS[entry.name] || TYPE_COLORS.outro}
                      />
                    ))}
                  </Pie>
                  <ChartLegend content={<ChartLegendContent />} />
                </PieChart>
              </ChartContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">
                Sem ocorrencias registadas
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Second Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Urgency Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuicao por Urgencia</CardTitle>
            <CardDescription>Comunicacoes e ocorrencias</CardDescription>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-[180px] w-full" />
            ) : stats?.commByUrgency && stats.commByUrgency.length > 0 ? (
              <ChartContainer config={urgencyChartConfig} className="h-[180px] w-full">
                <BarChart data={stats.commByUrgency} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" tick={{ fontSize: 11 }} />
                  <YAxis className="text-xs" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {stats.commByUrgency.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={URGENCY_COLORS[entry.name] || URGENCY_COLORS.media}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">
                Sem dados de urgencia
              </p>
            )}
          </CardContent>
        </Card>

        {/* Tasks by Status */}
        <Card>
          <CardHeader>
            <CardTitle>Tarefas por Estado</CardTitle>
            <CardDescription>Progresso das tarefas</CardDescription>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-[180px] w-full" />
            ) : stats?.tasksByStatus && stats.tasksByStatus.length > 0 ? (
              <ChartContainer config={taskStatusConfig} className="h-[180px] w-full">
                <BarChart data={stats.tasksByStatus} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                  <XAxis type="number" className="text-xs" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" className="text-xs" tick={{ fontSize: 11 }} width={90} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {stats.tasksByStatus.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name] || STATUS_COLORS.aberta}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">
                Sem tarefas registadas
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ocorrencias Recentes */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Ocorrencias Recentes</CardTitle>
              <CardDescription>Problemas abertos que precisam de atencao</CardDescription>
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
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : ocorrencias && ocorrencias.length > 0 ? (
              <div className="space-y-3">
                {ocorrencias.map(occ => (
                  <div key={occ.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{occ.titulo}</p>
                      <p className="text-xs text-muted-foreground">{occ.descricao?.substring(0, 50) || "Sem descricao"}...</p>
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
                Nenhuma ocorrencia aberta. Excelente trabalho!
              </p>
            )}
          </CardContent>
        </Card>

        {/* Propostas de Decisao */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Propostas IA</CardTitle>
              <CardDescription>Sugestoes pendentes</CardDescription>
            </div>
            <Link href="/propostas-decisao">
              <Button variant="ghost" size="sm">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {propLoading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <Skeleton key={i} className="h-16 w-full" />)}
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

      {/* Tarefas Proximas */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Tarefas Proximas</CardTitle>
            <CardDescription>Acoes com prazos mais proximos</CardDescription>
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
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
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
              Nenhuma tarefa pendente. Parabens!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
