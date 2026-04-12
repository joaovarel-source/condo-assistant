import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Scale, Search, Plus, Edit2, Trash2 } from "lucide-react";
import { useState } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

const judicialSchema = z.object({
  condominioId: z.number(),
  tipoProcesso: z.string().optional(),
  entidade: z.string().optional(),
  descricao: z.string().optional(),
  dataAbertura: z.string().optional(),
  estado: z.enum(["aberto", "em_curso", "resolvido", "fechado"]).optional(),
  valor: z.string().optional(),
  observacoes: z.string().optional(),
});

type JudicialFormData = z.infer<typeof judicialSchema>;

export default function Judicial() {
  const [searchTerm, setSearchTerm] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const { data: processos, isLoading, refetch } = trpc.judicial.listar.useQuery();
  const updateMutation = trpc.judicial.update.useMutation({
    onSuccess: () => {
      toast.success("Processo atualizado com sucesso!");
      setEditOpen(false);
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao atualizar processo");
    },
  });

  const createMutation = trpc.judicial.criar.useMutation({
    onSuccess: () => {
      toast.success("Processo criado com sucesso!");
      setNewOpen(false);
      reset();
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao criar processo");
    },
  });

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<JudicialFormData>({
    resolver: zodResolver(judicialSchema),
  });

  const condominioIdWatch = watch("condominioId");

  // Filtrar processos
  const filteredProcessos = (processos ?? [])
    .filter((p: any) =>
      (p.condominioNome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.tipoProcesso?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.entidade?.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a: any, b: any) => {
      // Ordenar por código do condomínio
      const codeA = parseInt(a.condominioCode ?? "0") || 0;
      const codeB = parseInt(b.condominioCode ?? "0") || 0;
      return codeA - codeB;
    });

  const handleEdit = (processo: any) => {
    setEditingId(processo.id);
    setValue("condominioId", processo.condominioId);
    setValue("tipoProcesso", processo.tipoProcesso || "");
    setValue("entidade", processo.entidade || "");
    setValue("descricao", processo.descricao || "");
    setValue("dataAbertura", processo.dataAbertura ? new Date(processo.dataAbertura).toISOString().split('T')[0] : "");
    setValue("estado", processo.estado || "aberto");
    setValue("valor", processo.valor ? processo.valor.toString() : "");
    setValue("observacoes", processo.observacoes || "");
    setEditOpen(true);
  };

  const handleNewClick = () => {
    reset();
    setEditingId(null);
    setNewOpen(true);
  };

  const onSubmit = (data: JudicialFormData) => {
    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        ...data,
        dataAbertura: data.dataAbertura ? new Date(data.dataAbertura) : undefined,
      } as any);
    } else {
      createMutation.mutate({
        ...data,
        dataAbertura: data.dataAbertura ? new Date(data.dataAbertura) : undefined,
      } as any);
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "aberto":
        return "bg-blue-50 text-blue-700";
      case "em_curso":
        return "bg-yellow-50 text-yellow-700";
      case "resolvido":
        return "bg-green-50 text-green-700";
      case "fechado":
        return "bg-gray-50 text-gray-700";
      default:
        return "bg-gray-50 text-gray-700";
    }
  };

  const { condominios } = useCondominios();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Processos Judiciais</h1>
          <p className="text-muted-foreground mt-2">
            Gestão operacional de processos judiciais
          </p>
        </div>
        <Button onClick={handleNewClick}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Processo
        </Button>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por condomínio, tipo ou entidade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Grelha */}
      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Carregando processos...</p>
          </CardContent>
        </Card>
      ) : filteredProcessos.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhum processo encontrado</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-semibold">Condomínio</th>
                    <th className="text-left py-3 px-4 font-semibold">Nº Proc. Seg.</th>
                    <th className="text-left py-3 px-4 font-semibold">Nº Proc. Perito</th>
                    <th className="text-left py-3 px-4 font-semibold">Elementos</th>
                    <th className="text-left py-3 px-4 font-semibold">Data Participação</th>
                    <th className="text-left py-3 px-4 font-semibold">Estado</th>
                    <th className="text-left py-3 px-4 font-semibold">Valor</th>
                    <th className="text-left py-3 px-4 font-semibold">Obs.</th>
                    <th className="text-center py-3 px-4 font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProcessos.map((processo: any) => (
                    <tr key={processo.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4 font-medium">{processo.condominioNome || "-"}</td>
                      <td className="py-3 px-4">{processo.tipoProcesso || "-"}</td>
                      <td className="py-3 px-4">{processo.entidade || "-"}</td>
                      <td className="py-3 px-4 max-w-xs truncate">{processo.descricao || "-"}</td>
                      <td className="py-3 px-4">
                        {processo.dataAbertura
                          ? new Date(processo.dataAbertura).toLocaleDateString("pt-PT")
                          : "-"}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-1 text-xs rounded ${getEstadoColor(processo.estado)}`}>
                          {processo.estado?.replace("_", " ").toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {processo.valor ? `€${parseFloat(processo.valor).toFixed(2)}` : "-"}
                      </td>
                      <td className="py-3 px-4 max-w-xs truncate">{processo.observacoes || "-"}</td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex gap-2 justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(processo)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dialog de Edição/Criação */}
      <Dialog open={editOpen || newOpen} onOpenChange={(open) => {
        if (!open) {
          setEditOpen(false);
          setNewOpen(false);
          reset();
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Processo" : "Novo Processo"}</DialogTitle>
            <DialogDescription>
              Preencha os dados do processo judicial
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="condominioId">Condomínio *</Label>
                <Select
                  value={condominioIdWatch?.toString() || ""}
                  onValueChange={(value) => setValue("condominioId", parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um condomínio" />
                  </SelectTrigger>
                  <SelectContent>
                    {condominios.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="estado">Estado</Label>
                <Select
                  defaultValue="aberto"
                  onValueChange={(value) => setValue("estado", value as any)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aberto">Aberto</SelectItem>
                    <SelectItem value="em_curso">Em Curso</SelectItem>
                    <SelectItem value="resolvido">Resolvido</SelectItem>
                    <SelectItem value="fechado">Fechado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tipoProcesso">Nº Proc. Seg.</Label>
                <Input
                  id="tipoProcesso"
                  placeholder="Ex: Processo #2024-001"
                  {...register("tipoProcesso")}
                />
              </div>

              <div>
                <Label htmlFor="entidade">Nº Proc. Perito</Label>
                <Input
                  id="entidade"
                  placeholder="Ex: Perito #2024-001"
                  {...register("entidade")}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="descricao">Elementos</Label>
              <Textarea
                id="descricao"
                placeholder="Descreva os elementos do processo"
                {...register("descricao")}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dataAbertura">Data Participação</Label>
                <Input
                  id="dataAbertura"
                  type="date"
                  {...register("dataAbertura")}
                />
              </div>

              <div>
                <Label htmlFor="valor">Valor</Label>
                <Input
                  id="valor"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...register("valor")}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea
                id="observacoes"
                placeholder="Observações adicionais"
                {...register("observacoes")}
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditOpen(false);
                  setNewOpen(false);
                  reset();
                }}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={updateMutation.isPending || createMutation.isPending}>
                {editingId ? "Guardar alterações" : "Criar processo"}
              </Button>
            </div>

            {editingId && editingId > 0 && (
              <AnexosPdf modulo="judicial" registoId={editingId} condominioId={condominioIdWatch || undefined} />
            )}
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
