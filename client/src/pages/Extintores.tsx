import { useState } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { useCondominios, formatCondominio } from "@/hooks/useCondominios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit2, Trash2, Eye, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";

const extintorSchema = z.object({
  condominioId: z.number().min(1, "Condomínio obrigatório"),
      validaAte: z.date().refine(d => d instanceof Date, "Data obrigatória"),
  tipo: z.string().optional(),
  empresa: z.string().optional(),
  contactos: z.string().optional(),
  observacoes: z.string().optional(),
  tecnico: z.string().optional(),
});

type ExtintorForm = z.infer<typeof extintorSchema>;

export default function Extintores() {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedExtintor, setSelectedExtintor] = useState<any>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { condominios } = useCondominios();
  const { data: extintores, refetch } = trpc.extintores.listar.useQuery();

  const criarMutation = trpc.extintores.criar.useMutation({
    onSuccess: () => {
      toast.success("Extintor criado com sucesso");
      refetch();
      setOpen(false);
      reset();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const atualizarMutation = trpc.extintores.atualizar.useMutation({
    onSuccess: () => {
      toast.success("Extintor atualizado com sucesso");
      refetch();
      setOpen(false);
      reset();
      setEditingId(null);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deletarMutation = trpc.extintores.deletar.useMutation({
    onSuccess: () => {
      toast.success("Extintor deletado com sucesso");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<ExtintorForm>({
    resolver: zodResolver(extintorSchema),
    defaultValues: {
      condominioId: 0,
      validaAte: new Date(),
      tipo: "",
      empresa: "",
      contactos: "",
      observacoes: "",
      tecnico: "",
    },
  });

  const onSubmit = async (data: ExtintorForm) => {
    if (editingId) {
      atualizarMutation.mutate({ ...data, id: editingId });
    } else {
      criarMutation.mutate(data);
    }
  };

  const handleEdit = (extintor: any) => {
    setEditingId(extintor.id);
    reset({
      condominioId: extintor.condominioId,
      validaAte: new Date(extintor.validaAte),
      tipo: extintor.tipo || "",
      empresa: extintor.empresa || "",
      contactos: extintor.contactos || "",
      observacoes: extintor.observacoes || "",
      tecnico: extintor.tecnico || "",
    });
    setOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem a certeza que deseja deletar este extintor?")) {
      deletarMutation.mutate(id);
    }
  };

  const handleViewDetail = (extintor: any) => {
    setSelectedExtintor(extintor);
    setShowDetail(true);
  };

  const getStatusBadge = (diasAte: number | null) => {
    if (!diasAte) return null;
    if (diasAte < 0) {
      return <Badge variant="destructive" className="flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Vencido</Badge>;
    } else if (diasAte <= 30) {
      return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="w-3 h-3" /> Perto vencimento</Badge>;
    } else {
      return <Badge variant="outline" className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Válido</Badge>;
    }
  };

  const filteredExtintores = extintores?.filter((ext: any) => {
    const condLabel = formatCondominio(ext.condominioId, condominios);
    const searchLower = searchTerm.toLowerCase();
    return (
      condLabel.toLowerCase().includes(searchLower) ||
      ext.tipo?.toLowerCase().includes(searchLower) ||
      ext.empresa?.toLowerCase().includes(searchLower) ||
      ext.tecnico?.toLowerCase().includes(searchLower)
    );
  }) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Extintores / Equipamentos</h1>
          <p className="text-muted-foreground">Gerencie os extintores e equipamentos de segurança</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingId(null); reset(); }}>
              <Plus className="w-4 h-4 mr-2" /> Novo Extintor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Extintor" : "Novo Extintor"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto space-y-4 px-1">
                <div>
                  <label className="text-sm font-medium">Condomínio *</label>
                  <select {...register("condominioId", { valueAsNumber: true })} className="w-full border rounded px-3 py-2">
                    <option value="">Selecione um condomínio</option>
                    {condominios.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                  {errors.condominioId && <p className="text-red-500 text-xs">{errors.condominioId.message}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium">Válida Até *</label>
                  <input type="date" {...register("validaAte", { valueAsDate: true })} className="w-full border rounded px-3 py-2" />
                  {errors.validaAte && <p className="text-red-500 text-xs">{errors.validaAte.message}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium">Tipo</label>
                  <Input {...register("tipo")} placeholder="Ex: Extintor CO2" />
                </div>

                <div>
                  <label className="text-sm font-medium">Empresa</label>
                  <Input {...register("empresa")} placeholder="Ex: Empresa de Manutenção" />
                </div>

                <div>
                  <label className="text-sm font-medium">Contactos</label>
                  <Input {...register("contactos")} placeholder="Ex: 212 345 678" />
                </div>

                <div>
                  <label className="text-sm font-medium">Técnico</label>
                  <Input {...register("tecnico")} placeholder="Nome do técnico" />
                </div>

                <div>
                  <label className="text-sm font-medium">Observações</label>
                  <Textarea {...register("observacoes")} placeholder="Observações adicionais" rows={3} />
                </div>

                {editingId && (
                  <AnexosPdf modulo="extintores" registoId={editingId} condominioId={watch("condominioId") || undefined} />
                )}
              </div>

              <div className="flex gap-2 pt-3 flex-shrink-0">
                <Button type="submit" disabled={criarMutation.isPending || atualizarMutation.isPending}>
                  {editingId ? "Atualizar" : "Guardar"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Pesquisar por condomínio, tipo, empresa ou técnico..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
      </div>

      <div className="grid gap-4">
        {filteredExtintores.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              Nenhum extintor encontrado
            </CardContent>
          </Card>
        ) : (
          filteredExtintores.map((extintor: any) => {
            const condLabel = formatCondominio(extintor.condominioId, condominios);
            return (
              <Card key={extintor.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {condLabel}
                        {getStatusBadge(extintor.diasAteProximaInspecao)}
                      </CardTitle>
                      <CardDescription>{extintor.tipo || "Tipo não especificado"}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleViewDetail(extintor)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleEdit(extintor)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(extintor.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Válida Até</p>
                      <p className="font-medium">{new Date(extintor.validaAte).toLocaleDateString("pt-PT")}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Dias até Inspeção</p>
                      <p className="font-medium">{extintor.diasAteProximaInspecao || "-"} dias</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Empresa</p>
                      <p className="font-medium">{extintor.empresa || "-"}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Técnico</p>
                      <p className="font-medium">{extintor.tecnico || "-"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {showDetail && selectedExtintor && (
        <Dialog open={showDetail} onOpenChange={setShowDetail}>
          <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>Detalhe do Extintor</DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto space-y-6 px-1">
              <div>
                <h3 className="font-semibold mb-2">Dados Base</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Condomínio</p>
                    <p>{formatCondominio(selectedExtintor.condominioId, condominios)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tipo</p>
                    <p>{selectedExtintor.tipo || "-"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Inspeção</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Válida Até</p>
                    <p>{new Date(selectedExtintor.validaAte).toLocaleDateString("pt-PT")}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Dias até Próxima Inspeção</p>
                    <p>{selectedExtintor.diasAteProximaInspecao || "-"} dias</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Manutenção</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Empresa</p>
                    <p>{selectedExtintor.empresa || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Contactos</p>
                    <p>{selectedExtintor.contactos || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Técnico</p>
                    <p>{selectedExtintor.tecnico || "-"}</p>
                  </div>
                </div>
              </div>

              {selectedExtintor.observacoes && (
                <div>
                  <h3 className="font-semibold mb-2">Observações</h3>
                  <p className="text-sm whitespace-pre-wrap">{selectedExtintor.observacoes}</p>
                </div>
              )}

              <AnexosPdf modulo="extintores" registoId={selectedExtintor.id} condominioId={selectedExtintor.condominioId} />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
