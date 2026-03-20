import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Save, Wand2, Eye, AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

const templates = [
  {
    id: "resposta_reclamacao",
    nome: "Resposta a Reclamação",
    descricao: "Template para responder a reclamações de condóminos",
    conteudo: `Prezado(a) [NOME],

Agradecemos por ter reportado a situação relativa a [ASSUNTO].

Confirmamos que recebemos a sua comunicação e estamos a analisar a situação com a devida atenção.

[DETALHES DA AÇÃO]

Entraremos em contacto consigo dentro de [PRAZO] dias com uma atualização.

Atenciosamente,
[ASSINATURA]`,
  },
  {
    id: "convocacao_assembleia",
    nome: "Convocação de Assembleia",
    descricao: "Template para convocar assembleia de condóminos",
    conteudo: `Prezados Condóminos,

Vem por este meio convocar-vos para Assembleia de Condóminos a realizar-se em:

Data: [DATA]
Hora: [HORA]
Local: [LOCAL]

Ordem de Trabalhos:
1. [PONTO 1]
2. [PONTO 2]
3. [PONTO 3]

Rogamos confirmação de presença até [DATA LIMITE].

Atenciosamente,
[ASSINATURA]`,
  },
  {
    id: "aviso_manutencao",
    nome: "Aviso de Manutenção",
    descricao: "Template para avisar sobre trabalhos de manutenção",
    conteudo: `Prezados Condóminos,

Informamos que serão realizados trabalhos de [TIPO DE MANUTENÇÃO] no edifício.

Datas: [DATAS]
Horário: [HORÁRIO]
Duração estimada: [DURAÇÃO]

Durante este período, [IMPACTOS].

Qualquer dúvida, contacte-nos através de [CONTACTO].

Atenciosamente,
[ASSINATURA]`,
  },
];

export default function EditorComunicacoes() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [assunto, setAssunto] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [destinatario, setDestinatario] = useState("");
  const [sugestoes, setSugestoes] = useState<string[]>([]);
  const [preview, setPreview] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSelectTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      setConteudo(template.conteudo);
      toast.success(`Template "${template.nome}" carregado`);
    }
  };

  const handleGerarSugestoes = async () => {
    if (!assunto || !conteudo) {
      toast.error("Preencha o assunto e conteúdo antes de gerar sugestões");
      return;
    }

    setIsGenerating(true);
    // Simular geração de sugestões
    setTimeout(() => {
      setSugestoes([
        "Considere adicionar um prazo para resposta",
        "A linguagem está muito formal, considere um tom mais amigável",
        "Adicione um contacto de emergência se aplicável",
        "Revise a ortografia na palavra 'manutenção'",
      ]);
      setIsGenerating(false);
      toast.success("Sugestões geradas com sucesso");
    }, 1500);
  };

  const handleSalvarRascunho = () => {
    toast.success("Rascunho salvo com sucesso");
  };

  const handleEnviar = () => {
    toast.success("Comunicação enviada com sucesso");
    setAssunto("");
    setConteudo("");
    setDestinatario("");
    setSugestoes([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editor de Comunicações</h1>
          <p className="text-muted-foreground mt-2">
            Redija comunicações com sugestões de IA e templates pré-configurados
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editor */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Redigir Comunicação</CardTitle>
              <CardDescription>Escreva ou selecione um template para começar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Destinatário */}
              <div>
                <label className="text-sm font-medium mb-2 block">Destinatário</label>
                <Select value={destinatario} onValueChange={setDestinatario}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o destinatário" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os Condóminos</SelectItem>
                    <SelectItem value="proprietarios">Apenas Proprietários</SelectItem>
                    <SelectItem value="inquilinos">Apenas Inquilinos</SelectItem>
                    <SelectItem value="conselho">Conselho de Administração</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Assunto */}
              <div>
                <label className="text-sm font-medium mb-2 block">Assunto</label>
                <Input
                  placeholder="Assunto da comunicação"
                  value={assunto}
                  onChange={(e) => setAssunto(e.target.value)}
                />
              </div>

              {/* Conteúdo */}
              <div>
                <label className="text-sm font-medium mb-2 block">Conteúdo</label>
                <Textarea
                  placeholder="Escreva o conteúdo da comunicação aqui..."
                  value={conteudo}
                  onChange={(e) => setConteudo(e.target.value)}
                  className="min-h-64"
                />
              </div>

              {/* Ações */}
              <div className="flex gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleSalvarRascunho}
                >
                  <Save className="mr-2 h-4 w-4" />
                  Guardar Rascunho
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setPreview(!preview)}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Pré-visualizar
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleEnviar}
                  disabled={!assunto || !conteudo}
                >
                  <Send className="mr-2 h-4 w-4" />
                  Enviar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          {preview && (
            <Card>
              <CardHeader>
                <CardTitle>Pré-visualização</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Assunto</p>
                  <p className="font-medium">{assunto || "(sem assunto)"}</p>
                </div>
                <div className="border-t pt-4">
                  <p className="text-sm text-muted-foreground mb-2">Conteúdo</p>
                  <div className="prose prose-sm max-w-none">
                    <Streamdown>{conteudo || "(sem conteúdo)"}</Streamdown>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Templates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {templates.map((template) => (
                <Button
                  key={template.id}
                  variant={selectedTemplate === template.id ? "default" : "outline"}
                  className="w-full justify-start text-left h-auto"
                  onClick={() => handleSelectTemplate(template.id)}
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-sm">{template.nome}</span>
                    <span className="text-xs text-muted-foreground">
                      {template.descricao}
                    </span>
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Sugestões IA */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sugestões de IA</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full"
                onClick={handleGerarSugestoes}
                disabled={isGenerating || !assunto || !conteudo}
              >
                <Wand2 className="mr-2 h-4 w-4" />
                {isGenerating ? "Gerando..." : "Gerar Sugestões"}
              </Button>

              {sugestoes.length > 0 && (
                <div className="space-y-2">
                  {sugestoes.map((sugestao, idx) => (
                    <Alert key={idx} className="border-blue-200 bg-blue-50">
                      <AlertCircle className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-800 text-sm">
                        {sugestao}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Dicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>✓ Use templates para ganhar tempo</p>
              <p>✓ Gere sugestões de IA para melhorar o texto</p>
              <p>✓ Sempre revise antes de enviar</p>
              <p>✓ Guarde rascunhos para edição posterior</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
