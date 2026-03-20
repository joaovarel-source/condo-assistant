import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText,
  Download,
  Calendar,
  BarChart3,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface RelatorioTemplate {
  id: string;
  nome: string;
  descricao: string;
  icon: React.ReactNode;
  formato: 'pdf' | 'ppt' | 'video';
  duracao?: string;
}

const relatorioTemplates: RelatorioTemplate[] = [
  {
    id: 'resumo-mensal',
    nome: 'Resumo Mensal',
    descricao: 'Relatório mensal com comunicações, ocorrências e propostas',
    icon: <FileText className="h-5 w-5" />,
    formato: 'pdf',
  },
  {
    id: 'analise-quotas',
    nome: 'Análise de Quotas',
    descricao: 'Detalhamento de quotas em atraso e previsões',
    icon: <BarChart3 className="h-5 w-5" />,
    formato: 'pdf',
  },
  {
    id: 'apresentacao-assembleia',
    nome: 'Apresentação de Assembleia',
    descricao: 'Slides para apresentação em assembleia de condomínios',
    icon: <TrendingUp className="h-5 w-5" />,
    formato: 'ppt',
  },
  {
    id: 'video-assembleia',
    nome: 'Vídeo para Assembleia',
    descricao: 'Vídeo de apresentação com dados e propostas (Manus 1.6 Max)',
    icon: <FileText className="h-5 w-5" />,
    formato: 'video',
    duracao: '5-10 min',
  },
  {
    id: 'analise-comunicacoes',
    nome: 'Análise de Comunicações',
    descricao: 'Relatório de e-mails recebidos e respostas enviadas',
    icon: <AlertCircle className="h-5 w-5" />,
    formato: 'pdf',
  },
  {
    id: 'dashboard-executivo',
    nome: 'Dashboard Executivo',
    descricao: 'Visão geral com KPIs e métricas principais',
    icon: <BarChart3 className="h-5 w-5" />,
    formato: 'pdf',
  },
];

export default function Relatorios() {
  const [selectedCondominioId, setSelectedCondominioId] = useState<string>('');
  const [selectedPeriodo, setSelectedPeriodo] = useState('mes-atual');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReports, setGeneratedReports] = useState<string[]>([]);

  const handleGenerateReport = async (templateId: string) => {
    if (!selectedCondominioId) {
      toast.error('Selecione um condomínio');
      return;
    }

    setIsGenerating(true);
    try {
      // Simular geração de relatório
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const reportName = `${templateId}-${Date.now()}`;
      setGeneratedReports([...generatedReports, reportName]);
      
      const template = relatorioTemplates.find(t => t.id === templateId);
      toast.success(`${template?.nome} gerado com sucesso!`);
    } catch (error) {
      toast.error('Erro ao gerar relatório');
    } finally {
      setIsGenerating(false);
    }
  };

  const getFormatoColor = (formato: string) => {
    switch (formato) {
      case 'pdf':
        return 'bg-red-100 text-red-800';
      case 'ppt':
        return 'bg-orange-100 text-orange-800';
      case 'video':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground mt-2">
            Gere relatórios profissionais em PDF, PowerPoint e vídeo
          </p>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configuração</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Condomínio
              </label>
              <select
                value={selectedCondominioId}
                onChange={(e) => setSelectedCondominioId(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-background"
              >
                <option value="">Selecione um condomínio</option>
                <option value="1">Condomínio A</option>
                <option value="2">Condomínio B</option>
                <option value="3">Condomínio C</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Período
              </label>
              <select
                value={selectedPeriodo}
                onChange={(e) => setSelectedPeriodo(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-background"
              >
                <option value="mes-atual">Mês Atual</option>
                <option value="mes-anterior">Mês Anterior</option>
                <option value="trimestre">Trimestre</option>
                <option value="semestre">Semestre</option>
                <option value="ano">Ano</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="templates" className="space-y-4">
        <TabsList>
          <TabsTrigger value="templates">Modelos</TabsTrigger>
          <TabsTrigger value="gerados">Relatórios Gerados</TabsTrigger>
        </TabsList>

        {/* Modelos */}
        <TabsContent value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatorioTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="text-primary mt-1">{template.icon}</div>
                      <div>
                        <CardTitle className="text-base">{template.nome}</CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {template.descricao}
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge className={getFormatoColor(template.formato)}>
                      {template.formato.toUpperCase()}
                    </Badge>
                    {template.duracao && (
                      <span className="text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3 inline mr-1" />
                        {template.duracao}
                      </span>
                    )}
                  </div>

                  {template.formato === 'video' && (
                    <Alert className="border-purple-200 bg-purple-50">
                      <AlertCircle className="h-4 w-4 text-purple-600" />
                      <AlertDescription className="text-purple-800 text-xs">
                        Gerado com Manus 1.6 Max - Vídeo em alta qualidade
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button
                    onClick={() => handleGenerateReport(template.id)}
                    disabled={!selectedCondominioId || isGenerating}
                    className="w-full"
                    size="sm"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Gerar {template.formato.toUpperCase()}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Relatórios Gerados */}
        <TabsContent value="gerados">
          <Card>
            <CardHeader>
              <CardTitle>Relatórios Gerados Recentemente</CardTitle>
              <CardDescription>
                Clique para fazer download
              </CardDescription>
            </CardHeader>
            <CardContent>
              {generatedReports.length > 0 ? (
                <div className="space-y-3">
                  {generatedReports.map((report) => (
                    <div
                      key={report}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-medium text-sm">{report}</p>
                          <p className="text-xs text-muted-foreground">
                            Gerado há poucos minutos
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nenhum relatório gerado ainda. Selecione um modelo acima para começar.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Sobre os Relatórios</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            <strong>PDF:</strong> Relatórios profissionais em formato PDF, prontos para imprimir ou partilhar.
          </p>
          <p>
            <strong>PowerPoint:</strong> Apresentações interativas para assembleias e reuniões.
          </p>
          <p>
            <strong>Vídeo (Manus 1.6 Max):</strong> Vídeos de apresentação com dados, gráficos e narração automática.
          </p>
          <p>
            Todos os relatórios incluem análise de dados, gráficos e recomendações baseadas em IA.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
