import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import AnexosPdf from "@/components/AnexosPdf";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Plus, Download, Edit2 } from "lucide-react";
import { exportToCsv } from "@/lib/exportCsv";
import { useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc";
import { useCondominios, formatCondominio } from "@/hooks/useCondominios";

const createOcorrenciaSchema = z.object({
  condominioId: z.number(),
  titulo: z.string().min(1, "Título é obrigatório"),
  descricao: z.string().optional(),
  tipo: z.enum(["obra", "quota", "reclamacao", "fornecedor", "assembleia", "outro"]),
  urgencia: z.enum(["baixa", "media", "alta", "critica"]),
  estadoExecucao: z.enum(["pendente", "em_curso", "finalizada"]).optional(),
  prazoConclusao: z.string().optional(),
  dataConclusaoReal: z.string().optional(),
  observacoesExecucao: z.string().optional(),
});

type CreateOcorrenciaInput = z.infer<typeof createOcorrenciaSchema>;

export default function Ocorrencias() {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const { data: ocorrencias, isLoading, refetch } = trpc.ocorrencias.list.useQuery({
    limit: 100,
  });
  const { condominios } = useCondominios();

  const createMutation = trpc.ocorrencias.create.useMutation({
    onSuccess: () => {
      toast.success("Ocorrência criada com sucesso");
      setOpen(false);
      reset();
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  const updateMutation = trpc.ocorrencias.update.useMutation({
    onSuccess: () => {
      toast.success("Ocorrência atualizada com sucesso");
      setOpen(false);
      setEditingId(null);
      reset();
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
    setValue,
  } = useForm<CreateOcorrenciaInput>({
    resolver: zodResolver(createOcorrenciaSchema),
    defaultValues: {
      urgencia: "media",
      tipo: "outro",
      estadoExecucao: "pendente",
    },
  });

  const onSubmit = (data: any) => {
    const payload = {
      ...data,
      condominioId: Number(data.condominioId),
    };

    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        ...payload,
      });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleEdit = (occ: any) => {
    setEditingId(occ.id);
    setValue("condominioId", occ.condominioId ? String(occ.condominioId) : "" as any);
    setValue("titulo", occ.titulo);
    setValue("descricao", occ.descricao || "");
    setValue("tipo", occ.tipo || "outro");
    setValue("urgencia", occ.urgencia || "media");
    setValue("estadoExecucao", occ.estadoExecucao || "pendente");
    setValue("prazoConclusao", occ.prazoConclusao ? new Date(occ.prazoConclusao).toISOString().split('T')[0] : "");
    setValue("dataConclusaoReal", occ.dataConclusaoReal ? new Date(occ.dataConclusaoReal).toISOString().split('T')[0] : "");
    setValue("observacoesExecucao", occ.observacoesExecucao || "");
    setOpen(true);
  };

  const handleNewOcorrencia = () => {
    setEditingId(null);
    reset({
      urgencia: "media",
      tipo: "outro",
      estadoExecucao: "pendente",
    });
    setOpen(true);
  };

  const getUrgencyColor = (urgency: string | null) => {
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

  const getTypeColor = (type: string | null) => {
    switch (type) {
      case "obra":
        return "bg-blue-100 text-blue-800";
      case "quota":
        return "bg-purple-100 text-purple-800";
      case "reclamacao":
        return "bg-red-100 text-red-800";
      case "fornecedor":
        return "bg-green-100 text-green-800";
      case "assembleia":
        return "bg-indigo-100 text-indigo-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getEstadoExecucaoColor = (estado: string | null) => {
    switch (estado) {
      case "pendente":
        return "bg-gray-100 text-gray-800";
      case "em_curso":
        return "bg-blue-100 text-blue-800";
      case "finalizada":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Group by estado
  const groupedOcorrencias = {
    pendente: (ocorrencias || []).filter(o => o.estadoExecucao === 'pendente').sort((a, b) => {
      if (a.prazoConclusao && b.prazoConclusao) {
        return new Date(a.prazoConclusao).getTime() - new Date(b.prazoConclusao).getTime();
      }
      return 0;
    }),
    em_curso: (ocorrencias || []).filter(o => o.estadoExecucao === 'em_curso').sort((a, b) => {
      if (a.prazoConclusao && b.prazoConclusao) {
        return new Date(a.prazoConclusao).getTime() - new Date(b.prazoConclusao).getTime();
      }
      return 0;
    }),
    finalizada: (ocorrencias || []).filter(o => o.estadoExecucao === 'finalizada').sort((a, b) => {
      if (a.dataConclusaoReal && b.dataConclusaoReal) {
        return new Date(b.dataConclusaoReal).getTime() - new Date(a.dataConclusaoReal).getTime();
      }
      return 0;
    }),
  };

  const renderOcorrenciaCard = (occ: any) => (
    <div
      key={occ.id}
      className="flex flex-col gap-2 p-4 border rounded-lg hover:bg-accent/50 transition-colors break-words"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <p className="font-medium text-sm break-words">{occ.titulo}</p>
          </div>
          {occ.descricao && (
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2 break-words">
              {occ.descricao}
            </p>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleEdit(occ)}
          className="ml-2 flex-shrink-0"
        >
          <Edit2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge className={`text-xs ${getTypeColor(occ.tipo)}`}>
          {occ.tipo || "outro"}
        </Badge>
        <Badge className={`text-xs ${getUrgencyColor(occ.urgencia)}`}>
          {occ.urgencia || "media"}
        </Badge>
      </div>
      <div className="text-xs text-muted-foreground space-y-1">
        <p>
          Aberta em:{" "}
          {occ.dataAbertura
            ? new Date(occ.dataAbertura).toLocaleDateString("pt-PT")
            : "Data desconhecida"}
        </p>
        {occ.prazoConclusao && (
          <p>
            Prazo:{" "}
            {new Date(occ.prazoConclusao).toLocaleDateString("pt-PT")}
          </p>
        )}
        {occ.dataConclusaoReal && (
          <p>
            Finalizada em:{" "}
            {new Date(occ.dataConclusaoReal).toLocaleDateString("pt-PT")}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ocorrências</h1>
          <p className="text-muted-foreground mt-2">
            Gerencie problemas e incidentes nos condomínios
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => {
            if (!ocorrencias || ocorrencias.length === 0) { toast.info("Sem dados para exportar"); return; }
            exportToCsv("ocorrencias", ocorrencias.map(o => ({
              Titulo: o.titulo,
              Descricao: (o.descricao || '').substring(0, 200),
              Tipo: o.tipo || '',
              Urgencia: o.urgencia || '',
              EstadoExecucao: o.estadoExecucao || '',
              Responsavel: o.responsavel || '',
              DataAbertura: o.dataAbertura ? new Date(o.dataAbertura).toLocaleDateString('pt-PT') : '',
            })));
            toast.success("CSV exportado com sucesso");
          }}>
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleNewOcorrencia} style={{backgroundColor: '#d91cf2'}}>
                <Plus className="mr-2 h-4 w-4" />
                Nova Ocorrencia
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl w-[calc(100vw-2rem)] max-h-[90vh] flex flex-col p-0">
              <DialogHeader className="px-6 pt-6">
                <DialogTitle>
                  {editingId ? "Editar Ocorrência" : "Criar Nova Ocorrência"}
                </DialogTitle>
                <DialogDescription>
                  {editingId ? "Altere os dados da ocorrência" : "Registre um novo problema ou incidente"}
                </DialogDescription>
              </DialogHeader>
              {/*
                Form ocupa o restante do diálogo em coluna; a área de campos
                rola, e o footer com os botões fica fixo (flex-shrink-0 no fim).
              */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col flex-1 min-h-0"
              >
              <div className="space-y-4 px-6 py-4 flex-1 overflow-y-auto">
                <div className="min-w-0">
                  <label className="text-sm font-medium mb-2 block">Condomínio *</label>
                  <select
                    {...register("condominioId", { valueAsNumber: true })}
                    className="w-full max-w-full px-3 py-2 border rounded-md truncate"
                  >
                    <option value="">Selecione um condomínio</option>
                    {condominios.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  {errors.condominioId && (
                    <p className="text-xs text-red-500 mt-1">{errors.condominioId.message}</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Título *</label>
                  <Input
                    {...register("titulo")}
                    placeholder="Descrição breve da ocorrência"
                    className="w-full max-w-full"
                  />
                  {errors.titulo && (
                    <p className="text-xs text-red-500 mt-1">{errors.titulo.message}</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Descrição</label>
                  <Textarea
                    {...register("descricao")}
                    placeholder="Detalhes completos da ocorrência"
                    rows={5}
                    className="resize-y min-h-[120px] whitespace-pre-wrap break-words"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <label className="text-sm font-medium mb-2 block">Tipo *</label>
                    <select
                      {...register("tipo")}
                      className="w-full max-w-full px-3 py-2 border rounded-md truncate"
                    >
                      <option value="obra">Obra</option>
                      <option value="quota">Quota</option>
                      <option value="reclamacao">Reclamação</option>
                      <option value="fornecedor">Fornecedor</option>
                      <option value="assembleia">Assembleia</option>
                      <option value="outro">Outro</option>
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label className="text-sm font-medium mb-2 block">Urgência *</label>
                    <select
                      {...register("urgencia")}
                      className="w-full max-w-full px-3 py-2 border rounded-md truncate"
                    >
                      <option value="baixa">Baixa</option>
                      <option value="media">Média</option>
                      <option value="alta">Alta</option>
                      <option value="critica">Crítica</option>
                    </select>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="text-sm font-semibold mb-3">Execução</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div className="min-w-0">
                      <label className="text-sm font-medium mb-2 block">Estado de Execução</label>
                      <select
                        {...register("estadoExecucao")}
                        className="w-full max-w-full px-3 py-2 border rounded-md truncate"
                      >
                        <option value="">Selecione...</option>
                        <option value="pendente">Pendente</option>
                        <option value="em_curso">Em Curso</option>
                        <option value="finalizada">Finalizada</option>
                      </select>
                    </div>
                    <div className="min-w-0">
                      <label className="text-sm font-medium mb-2 block">Prazo de Conclusão</label>
                      <Input
                        {...register("prazoConclusao")}
                        type="date"
                        className="w-full max-w-full"
                      />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="text-sm font-medium mb-2 block">Data de Conclusão Real</label>
                    <Input
                      {...register("dataConclusaoReal")}
                      type="date"
                      className="w-full max-w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Observações de Execução</label>
                    <Textarea
                      {...register("observacoesExecucao")}
                      placeholder="Notas sobre o progresso da execução"
                      rows={4}
                      className="resize-y min-h-[100px] whitespace-pre-wrap break-words"
                    />
                  </div>
                </div>

                {editingId && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-semibold mb-3">Anexos PDF</h4>
                    <AnexosPdf modulo="ocorrencias" registoId={editingId} />
                  </div>
                )}
                {!editingId && (
                  <div className="border-t pt-4 bg-blue-50 p-3 rounded-md">
                    <p className="text-xs text-blue-700">Grave primeiro a ocorrência para anexar PDFs.</p>
                  </div>
                )}

              </div>
              {/* Footer fixo: fora do overflow-y-auto para os botões nunca rolarem */}
              <div className="flex flex-wrap gap-2 justify-end px-6 py-4 border-t bg-background flex-shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    setEditingId(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingId ? (updateMutation.isPending ? "Guardando..." : "Guardar alterações") : (createMutation.isPending ? "Criando..." : "Criar")}
                </Button>
              </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* 3 Blocos por Estado */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* PENDENTE */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-3 h-3 bg-gray-400 rounded-full"></span>
                Pendente ({groupedOcorrencias.pendente.length})
              </CardTitle>
              <CardDescription>
                Ocorrências aguardando início
              </CardDescription>
            </CardHeader>
            <CardContent>
              {groupedOcorrencias.pendente.length > 0 ? (
                <div className="space-y-3">
                  {groupedOcorrencias.pendente.map(renderOcorrenciaCard)}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nenhuma ocorrência pendente.
                </p>
              )}
            </CardContent>
          </Card>

          {/* EM CURSO */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-3 h-3 bg-blue-400 rounded-full"></span>
                Em Curso ({groupedOcorrencias.em_curso.length})
              </CardTitle>
              <CardDescription>
                Ocorrências em progresso
              </CardDescription>
            </CardHeader>
            <CardContent>
              {groupedOcorrencias.em_curso.length > 0 ? (
                <div className="space-y-3">
                  {groupedOcorrencias.em_curso.map(renderOcorrenciaCard)}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nenhuma ocorrência em curso.
                </p>
              )}
            </CardContent>
          </Card>

          {/* FINALIZADO */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-3 h-3 bg-green-400 rounded-full"></span>
                Finalizado ({groupedOcorrencias.finalizada.length})
              </CardTitle>
              <CardDescription>
                Ocorrências resolvidas
              </CardDescription>
            </CardHeader>
            <CardContent>
              {groupedOcorrencias.finalizada.length > 0 ? (
                <div className="space-y-3">
                  {groupedOcorrencias.finalizada.map(renderOcorrenciaCard)}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nenhuma ocorrência finalizada.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
