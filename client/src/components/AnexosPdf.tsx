import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { FileUp, FileText, Trash2, Download, Loader2 } from "lucide-react";

interface AnexosPdfProps {
  modulo: string;
  registoId: number;
  condominioId?: number;
  readOnly?: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function AnexosPdf({ modulo, registoId, condominioId, readOnly = false }: AnexosPdfProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: anexos, isLoading, refetch } = trpc.anexos.listar.useQuery(
    { modulo, registoId },
    { enabled: registoId > 0 }
  );

  const uploadMutation = trpc.anexos.upload.useMutation({
    onSuccess: () => {
      refetch();
      setError(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    onError: (err) => {
      setError("Erro ao enviar ficheiro: " + err.message);
    },
  });

  const removerMutation = trpc.anexos.remover.useMutation({
    onSuccess: () => refetch(),
    onError: (err) => setError("Erro ao remover: " + err.message),
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    // Validar tipo
    if (file.type !== "application/pdf") {
      setError("Apenas ficheiros PDF são aceites.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Validar tamanho
    if (file.size > MAX_FILE_SIZE) {
      setError("Ficheiro demasiado grande. Máximo: 10MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      // Converter para base64
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      let binary = "";
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      const base64Data = btoa(binary);

      await uploadMutation.mutateAsync({
        modulo,
        registoId,
        condominioId,
        nomeFicheiro: file.name,
        base64Data,
        mimeType: file.type,
        tamanho: file.size,
      });
    } catch {
      // Error handled by mutation onError
    } finally {
      setUploading(false);
    }
  };

  const handleRemover = (id: number, nome: string) => {
    if (confirm(`Remover o ficheiro "${nome}"?`)) {
      removerMutation.mutate({ id });
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  if (registoId <= 0) return null;

  return (
    <div className="mt-4 border border-border rounded-lg p-4">
      <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <FileText className="w-4 h-4" />
        Anexos PDF
      </h4>

      {/* Upload area */}
      {!readOnly && (
        <div className="mb-3">
          <label
            className={`flex items-center justify-center gap-2 border-2 border-dashed border-muted-foreground/30 rounded-lg p-4 cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors ${uploading ? "opacity-50 pointer-events-none" : ""}`}
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm text-muted-foreground">A enviar...</span>
              </>
            ) : (
              <>
                <FileUp className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Clique para anexar PDF (máx. 10MB)
                </span>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={handleFileSelect}
              disabled={uploading}
            />
          </label>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mb-3 p-2 bg-destructive/10 text-destructive text-sm rounded">
          {error}
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          A carregar anexos...
        </div>
      )}

      {/* List of attachments */}
      {anexos && anexos.length > 0 && (
        <div className="space-y-2">
          {anexos.map((anexo) => (
            <div
              key={anexo.id}
              className="flex items-center justify-between gap-2 p-2 bg-muted/30 rounded-md"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <FileText className="w-4 h-4 text-red-500 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{anexo.nomeFicheiro}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatSize(anexo.tamanho ?? 0)}
                    {anexo.createdAt && ` · ${new Date(anexo.createdAt).toLocaleDateString("pt-PT")}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <a
                  href={anexo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded hover:bg-muted transition-colors"
                  title="Ver / Download"
                >
                  <Download className="w-4 h-4" />
                </a>
                {!readOnly && (
                  <button
                    onClick={() => handleRemover(anexo.id, anexo.nomeFicheiro)}
                    className="p-1.5 rounded hover:bg-destructive/10 text-destructive transition-colors"
                    title="Remover"
                    disabled={removerMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {anexos && anexos.length === 0 && !isLoading && (
        <p className="text-sm text-muted-foreground text-center py-2">
          Nenhum anexo PDF.
        </p>
      )}
    </div>
  );
}

export default AnexosPdf;
