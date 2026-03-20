import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  Activity,
  TrendingUp,
  Download,
  RefreshCw,
  Zap,
} from "lucide-react";
import { useState } from "react";

interface SyncEvent {
  id: string;
  tipo: 'gmail' | 'improxy';
  status: 'sucesso' | 'erro' | 'em_progresso';
  mensagem: string;
  dataHora: Date;
  duracao?: number;
  itemsSincronizados?: number;
}

// Mock data
const mockSyncEvents: SyncEvent[] = [
  {
    id: '1',
    tipo: 'gmail',
    status: 'sucesso',
    mensagem: 'Sincronizados 12 e-mails não lidos',
    dataHora: new Date(Date.now() - 300000),
    duracao: 2500,
    itemsSincronizados: 12,
  },
  {
    id: '2',
    tipo: 'improxy',
    status: 'erro',
    mensagem: 'Falha ao conectar ao Improxy - credenciais inválidas',
    dataHora: new Date(Date.now() - 600000),
    duracao: 1200,
  },
  {
    id: '3',
    tipo: 'gmail',
    status: 'sucesso',
    mensagem: 'Sincronizados 45 e-mails (últimos 3 meses)',
    dataHora: new Date(Date.now() - 3600000),
    duracao: 8500,
    itemsSincronizados: 45,
  },
];

const mockStats = {
  gmailTotal: 127,
  improxyTotal: 38,
  ultimaSincGmail: new Date(Date.now() - 300000),
  ultimaSincImproxy: new Date(Date.now() - 86400000),
  taxaSucesso: 85,
};

export default function SyncDashboard() {
  const [autoRefresh, setAutoRefresh] = useState(true);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sucesso':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'erro':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      case 'em_progresso':
        return <Clock className="h-5 w-5 text-yellow-600 animate-spin" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sucesso':
        return 'bg-green-50 border-green-200';
      case 'erro':
        return 'bg-red-50 border-red-200';
      case 'em_progresso':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-PT');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard de Sincronização</h1>
          <p className="text-muted-foreground mt-2">
            Monitore o status de sincronizações do Gmail e Improxy
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded"
            />
            Auto-atualizar
          </label>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              E-mails Sincronizados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.gmailTotal}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Última: {formatTime(mockStats.ultimaSincGmail)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Dados Improxy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.improxyTotal}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Última: {formatTime(mockStats.ultimaSincImproxy)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Taxa de Sucesso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.taxaSucesso}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Últimas 30 sincronizações
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className="bg-green-100 text-green-800">
              <Activity className="h-3 w-3 mr-1" />
              Operacional
            </Badge>
            <p className="text-xs text-muted-foreground mt-2">
              Todos os serviços ativos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="historico" className="space-y-4">
        <TabsList>
          <TabsTrigger value="historico">Histórico de Sincronizações</TabsTrigger>
          <TabsTrigger value="relatorios">Relatórios</TabsTrigger>
          <TabsTrigger value="configuracao">Configuração</TabsTrigger>
        </TabsList>

        {/* Histórico */}
        <TabsContent value="historico">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Sincronizações</CardTitle>
              <CardDescription>
                Últimas sincronizações do Gmail e Improxy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockSyncEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`p-4 border rounded-lg ${getStatusColor(event.status)}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        {getStatusIcon(event.status)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">
                              {event.tipo === 'gmail' ? 'Gmail' : 'Improxy'}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {event.status === 'sucesso'
                                ? 'Sucesso'
                                : event.status === 'erro'
                                ? 'Erro'
                                : 'Em Progresso'}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {event.mensagem}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>{formatTime(event.dataHora)}</span>
                            {event.duracao && (
                              <span>Duração: {formatDuration(event.duracao)}</span>
                            )}
                            {event.itemsSincronizados && (
                              <span>
                                <TrendingUp className="h-3 w-3 inline mr-1" />
                                {event.itemsSincronizados} itens
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Relatórios */}
        <TabsContent value="relatorios">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Relatório de Sincronizações</CardTitle>
                <CardDescription>
                  Exportar relatório detalhado em PDF
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Inclui histórico completo de sincronizações, erros e estatísticas.
                </p>
                <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 flex items-center justify-center gap-2 text-sm">
                  <Download className="h-4 w-4" />
                  Exportar PDF
                </button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Análise de Dados</CardTitle>
                <CardDescription>
                  Visualizar gráficos e estatísticas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Tendências de sincronização, taxa de sucesso e volume de dados.
                </p>
                <button className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 flex items-center justify-center gap-2 text-sm">
                  <Zap className="h-4 w-4" />
                  Ver Análise
                </button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Configuração */}
        <TabsContent value="configuracao">
          <Card>
            <CardHeader>
              <CardTitle>Configuração de Sincronizações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Aqui pode configurar a frequência de sincronizações automáticas e
                  outras preferências.
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Sincronização Automática do Gmail
                  </label>
                  <select className="w-full px-3 py-2 border rounded-md bg-background">
                    <option>A cada 5 minutos</option>
                    <option>A cada 15 minutos</option>
                    <option>A cada 30 minutos</option>
                    <option>A cada hora</option>
                    <option>Desativado</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Sincronização Automática do Improxy
                  </label>
                  <select className="w-full px-3 py-2 border rounded-md bg-background">
                    <option>A cada hora</option>
                    <option>A cada 2 horas</option>
                    <option>A cada 4 horas</option>
                    <option>Diariamente</option>
                    <option>Desativado</option>
                  </select>
                </div>

                <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 flex items-center justify-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Guardar Configurações
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Sobre o Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            Este dashboard monitora todas as sincronizações do Gmail e Improxy em tempo real.
          </p>
          <p>
            Pode visualizar o histórico completo, exportar relatórios e configurar a frequência
            de sincronizações automáticas.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
