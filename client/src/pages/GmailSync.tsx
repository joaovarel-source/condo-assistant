import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, FileText, Upload, Brain, CheckCircle2, AlertCircle, Save, Sparkles, FileUp, ClipboardPaste } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";

type AnaliseResult = {
  assunto: string;
  remetente: string;
  destinatario: string;
  tipo: string;
  urgencia: string;
  categoria: string;
  resumo: string;
  acoes_sugeridas: string[];
  palavras_chave: string[];
};

type ImportMode = 'text' | 'file';

export default function ImportarComunicacoes() {
  const [mode, setMode] = useState<ImportMode>('text');
  const [textoInput, setTextoInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [analise, setAnalise] = useState<AnaliseResult | null>(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [selectedCondominioId, setSelectedCondominioId] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Editable fields for review
  const [editAssunto, setEditAssunto] = useState('');
  const [editRemetente, setEditRemetente] = useState('');
  const [editDestinatario, setEditDestinatario] = useState('');
  const [editTipo, setEditTipo] = useState('email_recebido');
  const [editUrgencia, setEditUrgencia] = useState('media');

  const { data: condominios } = trpc.condominios.list.useQuery();
  const { data: comunicacoes } = trpc.comunicacoes.list.useQuery({ limit: 5 });

  const analisarTextoMutation = trpc.importacao.analisarTexto.useMutation({
    onSuccess: (data) => {
      if (data.success && data.analise) {
        const a = data.analise as AnaliseResult;
        setAnalise(a);
        setEditAssunto(a.assunto);
        setEditRemetente(a.remetente);
        setEditDestinatario(a.destinatario);
        setEditTipo(a.tipo);
        setEditUrgencia(a.urgencia);
        setShowReviewDialog(true);
      } else {
        toast.error(`Erro na analise: ${data.error || 'Erro desconhecido'}`);
      }
      setIsAnalyzing(false);
    },
    onError: (error: any) => {
      toast.error(`Erro: ${error.message}`);
      setIsAnalyzing(false);
    },
  });

  const analisarFicheiroMutation = trpc.importacao.analisarFicheiro.useMutation({
    onSuccess: (data) => {
      if (data.success && data.analise) {
        const a = data.analise as AnaliseResult;
        setAnalise(a);
        setEditAssunto(a.assunto);
        setEditRemetente(a.remetente);
        setEditDestinatario(a.destinatario);
        setEditTipo(a.tipo);
        setEditUrgencia(a.urgencia);
        setShowReviewDialog(true);
      } else {
        toast.error(`Erro na analise: ${data.error || 'Erro desconhecido'}`);
      }
      setIsAnalyzing(false);
    },
    onError: (error: any) => {
      toast.error(`Erro: ${error.message}`);
      setIsAnalyzing(false);
    },
  });

  const guardarMutation = trpc.importacao.guardar.useMutation({
    onSuccess: () => {
      toast.success("Comunicacao importada e guardada com sucesso!");
      setShowReviewDialog(false);
      setAnalise(null);
      setTextoInput('');
      setSelectedFile(null);
      setIsSaving(false);
    },
    onError: (error: any) => {
      toast.error(`Erro ao guardar: ${error.message}`);
      setIsSaving(false);
    },
  });

  const utils = trpc.useUtils();

  const handleAnalisarTexto = () => {
    if (textoInput.trim().length < 10) {
      toast.error("O texto deve ter pelo menos 10 caracteres");
      return;
    }
    setIsAnalyzing(true);
    analisarTextoMutation.mutate({
      texto: textoInput,
      condominioId: selectedCondominioId ? parseInt(selectedCondominioId) : undefined,
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Verificar tamanho (max 16MB)
    if (file.size > 16 * 1024 * 1024) {
      toast.error("Ficheiro demasiado grande. Maximo 16MB.");
      return;
    }

    // Verificar tipo
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'text/plain'];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Tipo de ficheiro nao suportado. Use PDF, imagens (JPG/PNG) ou texto.");
      return;
    }

    setSelectedFile(file);
  };

  const handleAnalisarFicheiro = async () => {
    if (!selectedFile) {
      toast.error("Selecione um ficheiro primeiro");
      return;
    }

    setIsAnalyzing(true);
    setIsUploading(true);

    try {
      // Converter ficheiro para base64
      const reader = new FileReader();
      const base64Data = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          // Remover o prefixo data:...;base64,
          const base64 = result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(selectedFile);
      });

      // Upload para S3 via API
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedFile.name,
          mimeType: selectedFile.type,
          data: base64Data,
        }),
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error || 'Erro no upload');
      }

      const { url: fileUrl } = await uploadResponse.json();
      setIsUploading(false);

      // Analisar com LLM
      analisarFicheiroMutation.mutate({
        fileName: selectedFile.name,
        fileUrl,
        mimeType: selectedFile.type,
        condominioId: selectedCondominioId ? parseInt(selectedCondominioId) : undefined,
      });
    } catch (error: any) {
      toast.error(`Erro no upload: ${error.message}`);
      setIsAnalyzing(false);
      setIsUploading(false);
    }
  };

  const handleGuardar = () => {
    setIsSaving(true);
    guardarMutation.mutate({
      assunto: editAssunto,
      corpo: textoInput || `[Importado de ficheiro: ${selectedFile?.name || 'documento'}]`,
      remetente: editRemetente,
      destinatario: editDestinatario,
      tipo: editTipo as 'email_recebido' | 'email_enviado' | 'nota_interna',
      urgencia: editUrgencia as 'baixa' | 'media' | 'alta' | 'critica',
      condominioId: selectedCondominioId ? parseInt(selectedCondominioId) : undefined,
      informacoesExtraidas: analise,
    }, {
      onSuccess: () => {
        utils.comunicacoes.list.invalidate();
      },
    });
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critica': return 'bg-red-100 text-red-800';
      case 'alta': return 'bg-orange-100 text-orange-800';
      case 'media': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Importar Comunicacoes</h1>
        <p className="text-muted-foreground mt-2">
          Cole e-mails, cartas ou carregue documentos para analise automatica com IA
        </p>
      </div>

      {/* Import Mode Selector */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => setMode('text')}
          className={`p-4 rounded-xl border-2 transition-all text-left ${
            mode === 'text'
              ? 'border-primary bg-primary/5 shadow-sm'
              : 'border-border hover:border-primary/50'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <ClipboardPaste className={`h-5 w-5 ${mode === 'text' ? 'text-primary' : 'text-muted-foreground'}`} />
            <span className="font-semibold">Colar Texto</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Cole o conteudo de um e-mail, carta ou comunicacao
          </p>
        </button>

        <button
          onClick={() => setMode('file')}
          className={`p-4 rounded-xl border-2 transition-all text-left ${
            mode === 'file'
              ? 'border-primary bg-primary/5 shadow-sm'
              : 'border-border hover:border-primary/50'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <FileUp className={`h-5 w-5 ${mode === 'file' ? 'text-primary' : 'text-muted-foreground'}`} />
            <span className="font-semibold">Carregar Ficheiro</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Carregue um PDF, imagem ou documento de texto
          </p>
        </button>
      </div>

      {/* Import Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            {mode === 'text' ? 'Colar e Analisar Texto' : 'Carregar e Analisar Ficheiro'}
          </CardTitle>
          <CardDescription>
            {mode === 'text'
              ? 'Cole o texto de um e-mail ou comunicacao. A IA ira categorizar, resumir e sugerir acoes.'
              : 'Carregue um PDF ou imagem. A IA ira extrair e analisar o conteudo automaticamente.'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Condominio Selector */}
          <div>
            <label className="text-sm font-medium mb-2 block">Condominio (opcional)</label>
            <Select value={selectedCondominioId} onValueChange={setSelectedCondominioId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um condominio" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum especifico</SelectItem>
                {condominios?.map((c: any) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {mode === 'text' ? (
            <>
              <Textarea
                placeholder="Cole aqui o texto do e-mail, carta ou comunicacao...&#10;&#10;Exemplo:&#10;Prezado Administrador,&#10;Venho por este meio informar que existe uma infiltracao no teto da minha fracao (3o Esq.)..."
                value={textoInput}
                onChange={(e) => setTextoInput(e.target.value)}
                className="min-h-[200px] resize-y"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {textoInput.length} caracteres
                </span>
                <Button
                  onClick={handleAnalisarTexto}
                  disabled={isAnalyzing || textoInput.trim().length < 10}
                  className="gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      A analisar com IA...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Analisar com IA
                    </>
                  )}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div
                className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-accent/30 transition-all"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {selectedFile ? (
                  <div className="space-y-2">
                    <FileText className="h-10 w-10 mx-auto text-primary" />
                    <p className="font-medium">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(selectedFile.size / 1024).toFixed(1)} KB - {selectedFile.type}
                    </p>
                    <Button variant="outline" size="sm" onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}>
                      Remover
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-10 w-10 mx-auto text-muted-foreground" />
                    <p className="font-medium">Clique para selecionar um ficheiro</p>
                    <p className="text-xs text-muted-foreground">
                      PDF, imagens (JPG, PNG) ou texto - Max 16MB
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={handleAnalisarFicheiro}
                  disabled={isAnalyzing || !selectedFile}
                  className="gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {isUploading ? 'A carregar...' : 'A analisar com IA...'}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Analisar com IA
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Recent Imports */}
      <Card>
        <CardHeader>
          <CardTitle>Comunicacoes Recentes</CardTitle>
          <CardDescription>
            Ultimas comunicacoes importadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {comunicacoes && comunicacoes.length > 0 ? (
            <div className="space-y-3">
              {comunicacoes.map((com: any) => (
                <div
                  key={com.id}
                  className="p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-1">
                    <p className="font-medium text-sm">{com.assunto}</p>
                    <Badge className={`text-xs ${getUrgencyColor(com.urgencia || 'media')}`}>
                      {com.urgencia || 'media'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    De: {com.remetente || "Desconhecido"} - {com.dataRecepcao ? new Date(com.dataRecepcao).toLocaleDateString("pt-PT") : "Sem data"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 space-y-2">
              <FileText className="h-10 w-10 mx-auto text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                Nenhuma comunicacao importada ainda
              </p>
              <p className="text-xs text-muted-foreground">
                Cole um e-mail ou carregue um documento acima para comecar
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* How it Works */}
      <Card>
        <CardHeader>
          <CardTitle>Como Funciona</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-accent/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</span>
                <h4 className="font-medium">Importar</h4>
              </div>
              <p className="text-muted-foreground text-xs">
                Cole o texto de um e-mail ou carregue um documento (PDF, imagem)
              </p>
            </div>
            <div className="p-4 bg-accent/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</span>
                <h4 className="font-medium">Analise IA</h4>
              </div>
              <p className="text-muted-foreground text-xs">
                A IA categoriza, resume e sugere acoes automaticamente
              </p>
            </div>
            <div className="p-4 bg-accent/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</span>
                <h4 className="font-medium">Guardar</h4>
              </div>
              <p className="text-muted-foreground text-xs">
                Revise a analise, ajuste se necessario e guarde na plataforma
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Review & Save Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Analise Concluida
            </DialogTitle>
            <DialogDescription>
              Revise os dados extraidos pela IA e ajuste se necessario antes de guardar.
            </DialogDescription>
          </DialogHeader>

          {analise && (
            <div className="space-y-4">
              {/* Resumo da IA */}
              <Alert className="border-blue-200 bg-blue-50">
                <Brain className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  <strong>Resumo IA:</strong> {analise.resumo}
                </AlertDescription>
              </Alert>

              {/* Editable fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Assunto</label>
                  <Input
                    value={editAssunto}
                    onChange={(e) => setEditAssunto(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Categoria</label>
                  <Badge className="mt-1">{analise.categoria}</Badge>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Remetente</label>
                  <Input
                    value={editRemetente}
                    onChange={(e) => setEditRemetente(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Destinatario</label>
                  <Input
                    value={editDestinatario}
                    onChange={(e) => setEditDestinatario(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Tipo</label>
                  <Select value={editTipo} onValueChange={setEditTipo}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email_recebido">E-mail Recebido</SelectItem>
                      <SelectItem value="email_enviado">E-mail Enviado</SelectItem>
                      <SelectItem value="nota_interna">Nota Interna</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Urgencia</label>
                  <Select value={editUrgencia} onValueChange={setEditUrgencia}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baixa">Baixa</SelectItem>
                      <SelectItem value="media">Media</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                      <SelectItem value="critica">Critica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Acoes Sugeridas */}
              {analise.acoes_sugeridas && analise.acoes_sugeridas.length > 0 && (
                <div>
                  <label className="text-sm font-medium mb-2 block">Acoes Sugeridas pela IA</label>
                  <div className="space-y-1">
                    {analise.acoes_sugeridas.map((acao, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm p-2 bg-accent/30 rounded">
                        <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{acao}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Palavras-chave */}
              {analise.palavras_chave && analise.palavras_chave.length > 0 && (
                <div>
                  <label className="text-sm font-medium mb-2 block">Palavras-chave</label>
                  <div className="flex flex-wrap gap-1">
                    {analise.palavras_chave.map((kw, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowReviewDialog(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleGuardar}
              disabled={isSaving}
              className="gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  A guardar...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Guardar Comunicacao
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
