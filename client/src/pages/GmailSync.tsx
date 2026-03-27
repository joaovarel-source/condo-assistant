import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Loader2, FileText, Upload, CheckCircle2, AlertCircle, Save, FileUp, ClipboardPaste } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";

type ImportMode = 'text' | 'file';

export default function ImportarComunicacoes() {
  const [mode, setMode] = useState<ImportMode>('text');
  const [textoInput, setTextoInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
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

  const guardarMutation = trpc.importacao.guardar.useMutation({
    onSuccess: () => {
      toast.success("Comunicacao importada e guardada com sucesso!");
      setShowReviewDialog(false);
      setTextoInput('');
      setSelectedFile(null);
      setIsSaving(false);
      setEditAssunto('');
      setEditRemetente('');
      setEditDestinatario('');
      setEditTipo('email_recebido');
      setEditUrgencia('media');
    },
    onError: (error: any) => {
      toast.error(`Erro ao guardar: ${error.message}`);
      setIsSaving(false);
    },
  });

  const utils = trpc.useUtils();

  const handlePrepararTexto = () => {
    if (textoInput.trim().length < 10) {
      toast.error("O texto deve ter pelo menos 10 caracteres");
      return;
    }
    setShowReviewDialog(true);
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

  const handlePrepararFicheiro = async () => {
    if (!selectedFile) {
      toast.error("Selecione um ficheiro primeiro");
      return;
    }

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

      setIsUploading(false);
      setShowReviewDialog(true);
    } catch (error: any) {
      toast.error(`Erro no upload: ${error.message}`);
      setIsUploading(false);
    }
  };

  const handleGuardar = () => {
    if (!editAssunto.trim()) {
      toast.error("Preencha o assunto");
      return;
    }

    setIsSaving(true);
    guardarMutation.mutate({
      assunto: editAssunto,
      corpo: textoInput || `[Importado de ficheiro: ${selectedFile?.name || 'documento'}]`,
      remetente: editRemetente,
      destinatario: editDestinatario,
      tipo: editTipo as 'email_recebido' | 'email_enviado' | 'nota_interna',
      urgencia: editUrgencia as 'baixa' | 'media' | 'alta' | 'critica',
      condominioId: selectedCondominioId && selectedCondominioId !== 'none' ? parseInt(selectedCondominioId) : undefined,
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
          Cole e-mails, cartas ou carregue documentos para registar no sistema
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
          <CardTitle>
            {mode === 'text' ? 'Colar Texto' : 'Carregar Ficheiro'}
          </CardTitle>
          <CardDescription>
            {mode === 'text'
              ? 'Cole o texto de um e-mail ou comunicacao. Preencha os dados e guarde.'
              : 'Carregue um PDF ou imagem. Preencha os dados e guarde.'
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
                  onClick={handlePrepararTexto}
                  disabled={isUploading || textoInput.trim().length < 10}
                  className="gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Preparando...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4" />
                      Rever e Guardar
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
                  onClick={handlePrepararFicheiro}
                  disabled={isUploading || !selectedFile}
                  className="gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      A carregar...
                    </>
                  ) : (
                    <>
                      <FileUp className="h-4 w-4" />
                      Rever e Guardar
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Rever e Guardar Comunicacao</DialogTitle>
            <DialogDescription>
              Preencha os campos obrigatórios e guarde a comunicacao
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            {/* Assunto */}
            <div>
              <label className="text-sm font-medium mb-2 block">Assunto *</label>
              <Input
                value={editAssunto}
                onChange={(e) => setEditAssunto(e.target.value)}
                placeholder="Assunto da comunicacao"
              />
            </div>

            {/* Remetente */}
            <div>
              <label className="text-sm font-medium mb-2 block">Remetente</label>
              <Input
                value={editRemetente}
                onChange={(e) => setEditRemetente(e.target.value)}
                placeholder="Quem enviou"
              />
            </div>

            {/* Destinatario */}
            <div>
              <label className="text-sm font-medium mb-2 block">Destinatario</label>
              <Input
                value={editDestinatario}
                onChange={(e) => setEditDestinatario(e.target.value)}
                placeholder="Para quem"
              />
            </div>

            {/* Tipo */}
            <div>
              <label className="text-sm font-medium mb-2 block">Tipo</label>
              <Select value={editTipo} onValueChange={setEditTipo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email_recebido">Email Recebido</SelectItem>
                  <SelectItem value="email_enviado">Email Enviado</SelectItem>
                  <SelectItem value="nota_interna">Nota Interna</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Urgencia */}
            <div>
              <label className="text-sm font-medium mb-2 block">Urgencia</label>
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

            {/* Conteudo Preview */}
            <div>
              <label className="text-sm font-medium mb-2 block">Conteudo</label>
              <div className="bg-muted p-3 rounded-lg max-h-[150px] overflow-y-auto text-sm">
                {textoInput || `[Ficheiro: ${selectedFile?.name}]`}
              </div>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Revise todos os dados antes de guardar. A comunicacao sera registada no sistema.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowReviewDialog(false)}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleGuardar}
              disabled={isSaving || !editAssunto.trim()}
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

      {/* Recent Communications */}
      {comunicacoes && comunicacoes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Comunicacoes Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {comunicacoes.map((com: any) => (
                <div key={com.id} className="flex items-start justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{com.assunto}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(com.createdAt).toLocaleDateString('pt-PT')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
