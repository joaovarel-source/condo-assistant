import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText,
  Download,
  AlertCircle,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface RelatorioTemplate {
  id: string;
  nome: string;
  descricao: string;
  icon: React.ReactNode;
  formato: 'pdf' | 'ppt';
}

const relatorioTemplates: RelatorioTemplate[] = [
  {
    id: 'resumo-mensal',
    nome: 'Resumo Mensal',
    descricao: 'Relatório mensal com comunicações e ocorrências',
    icon: <FileText className="h-5 w-5" />,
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
    id: 'relatorio-comunicacoes',
    nome: 'Relatório de Comunicações',
    descricao: 'Relatório de comunicações recebidas e enviadas',
    icon: <AlertCircle className="h-5 w-5" />,
    formato: 'pdf',
  },
];

export default function Relatorios() {
  const [selectedCondominioId, setSelectedCondominioId] = useState<string>('');
  const [selectedPeriodo, setSelectedPeriodo] = useState('mes-atual');
  const [isGenerating, setIsGenerating] = useState(false);

  // Carregar condomínios reais da base de dados
  const { data: condominios, isLoading: isLoadingCondominios } = trpc.condominios.list.useQuery();

  const handleGenerateReport = async (templateId: string) => {
    if (!selectedCondominioId) {
      toast.error('Selecione um condomínio');
      return;
    }

    setIsGenerating(true);
    try {
      const template = relatorioTemplates.find(t => t.id === templateId);
      const condominio = condominios?.find(c => c.id === parseInt(selectedCondominioId));
      
      if (!condominio) {
        toast.error('Condomínio não encontrado');
        return;
      }

      // Simular geração de relatório
      toast.success(`${template?.nome} para ${condominio.nome} pronto para download`);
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
            Gere relatórios em PDF e PowerPoint para gestão de condomínios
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
                Condomínio *
              </label>
              {isLoadingCondominios ? (
                <div className="w-full px-3 py-2 border rounded-lg bg-background text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Carregando condomínios...
                </div>
              ) : (
                <select
                  value={selectedCondominioId}
                  onChange={(e) => setSelectedCondominioId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg bg-background"
                >
                  <option value="">Selecione um condomínio</option>
                  {condominios && condominios.length > 0 ? (
                    condominios.map((condominio) => (
                      <option key={condominio.id} value={condominio.id.toString()}>
                        {condominio.nome}
                        {condominio.cidade ? ` (${condominio.cidade})` : ''}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>
                      Nenhum condomínio disponível
                    </option>
                  )}
                </select>
              )}
              {condominios && condominios.length === 0 && !isLoadingCondominios && (
                <p className="text-xs text-amber-600 mt-1">
                  Nenhum condomínio registado. Adicione condomínios na secção de Condomínios.
                </p>
              )}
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

      {/* Modelos de Relatórios */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Modelos Disponíveis</h2>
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
                </div>

                <Button
                  onClick={() => handleGenerateReport(template.id)}
                  disabled={!selectedCondominioId || isGenerating || isLoadingCondominios}
                  className="w-full"
                  size="sm"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Gerar {template.formato.toUpperCase()}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Info */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Os relatórios são gerados com base nos dados registados no sistema para o período e condomínio selecionados.
        </AlertDescription>
      </Alert>

      {/* Aviso se não há condomínios */}
      {condominios && condominios.length === 0 && !isLoadingCondominios && (
        <Alert className="border-amber-200 bg-amber-50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            Para gerar relatórios, é necessário ter pelo menos um condomínio registado. 
            Aceda à secção de <strong>Condomínios</strong> para adicionar um novo condomínio.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
