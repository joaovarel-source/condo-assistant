import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, Clock, Plus, Trash2, Edit2 } from "lucide-react";

const tiposInspecao = ["gas", "elevadores", "scie_incendio", "eletricidade", "carregamento_ve", "avac_ventilacao", "outros"];
const estados = ["pendente", "concluida", "com_problemas"];

const inspecaoSchema = z.object({
  condominioId: z.number().min(1, "Condomínio obrigatório"),
  tipoInspecao: z.enum(tiposInspecao as [string, ...string[]]),
  entidadeEmpresa: z.string().optional(),
  tecnico: z.string().optional(),
  dataUltimaInspecao: z.date().optional(),
  dataProximaInspecao: z.date().optional(),
  estado: z.enum(estados as [string, ...string[]]).optional(),
  resultado: z.string().optional(),
  observacoes: z.string().optional(),
  referenciaRelatorio: z.string().optional(),
  numeroCertificado: z.string().optional(),
  obrigatoria: z.boolean().optional(),
});

type InspecaoForm = z.infer<typeof inspecaoSchema>;

export default function Inspecoes() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { data: inspecoes = [], isLoading, refetch } = trpc.inspecoes.listar.useQuery();
  const { data: condominios = [] } = trpc.condominios.listar.useQuery();
  const criarMutation = trpc.inspecoes.criar.useMutation();
  const atualizarMutation = trpc.inspecoes.atualizar.useMutation();
  const deletarMutation = trpc.inspecoes.deletar.useMutation();

  const form = useForm<InspecaoForm>({
    resolver: zodResolver(inspecaoSchema),
    defaultValues: {
      estado: "pendente",
      obrigatoria: false,
    },
  });

  const onSubmit = async (data: InspecaoForm) => {
    try {
      if (editingId) {
        await atualizarMutation.mutateAsync({ id: editingId, ...data });
        toast.success("Inspeção atualizada com sucesso");
      } else {
        await criarMutation.mutateAsync(data);
        toast.success("Inspeção criada com sucesso");
      }
      setIsOpen(false);
      setEditingId(null);
      form.reset();
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Erro ao guardar inspeção");
    }
  };

  const handleEdit = (inspecao: any) => {
    setEditingId(inspecao.id);
    form.reset({
      ...inspecao,
      dataUltimaInspecao: inspecao.dataUltimaInspecao ? new Date(inspecao.dataUltimaInspecao) : undefined,
      dataProximaInspecao: inspecao.dataProximaInspecao ? new Date(inspecao.dataProximaInspecao) : undefined,
    });
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Tem a certeza que deseja eliminar esta inspeção?")) {
      try {
        await deletarMutation.mutateAsync(id);
        toast.success("Inspeção eliminada com sucesso");
        refetch();
      } catch (error: any) {
        toast.error(error.message || "Erro ao eliminar inspeção");
      }
    }
  };

  const getStatusColor = (dias: number | null) => {
    if (!dias) return "bg-gray-100";
    if (dias < 0) return "bg-red-100";
    if (dias < 30) return "bg-yellow-100";
    return "bg-green-100";
  };

  const getStatusIcon = (dias: number | null) => {
    if (!dias) return <Clock className="w-4 h-4" />;
    if (dias < 0) return <AlertCircle className="w-4 h-4 text-red-600" />;
    if (dias < 30) return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    return <CheckCircle2 className="w-4 h-4 text-green-600" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Inspeções</h1>
          <p className="text-gray-600">Gestão de inspeções técnicas</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingId(null); form.reset(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Nova Inspeção
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Inspeção" : "Nova Inspeção"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Condomínio *</Label>
                  <Select value={form.watch("condominioId")?.toString()} onValueChange={(v) => form.setValue("condominioId", parseInt(v))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar condomínio" />
                    </SelectTrigger>
                    <SelectContent>
                      {condominios.map((c: any) => (
                        <SelectItem key={c.id} value={c.id.toString()}>{c.name || c.nome}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Tipo de Inspeção *</Label>
                  <Select value={form.watch("tipoInspecao")} onValueChange={(v) => form.setValue("tipoInspecao", v as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {tiposInspecao.map((t) => (
                        <SelectItem key={t} value={t}>{t.replace(/_/g, " ").toUpperCase()}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Entidade / Empresa</Label>
                  <Input {...form.register("entidadeEmpresa")} placeholder="Nome da empresa" />
                </div>
                <div>
                  <Label>Técnico</Label>
                  <Input {...form.register("tecnico")} placeholder="Nome do técnico" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Data Última Inspeção</Label>
                  <Input type="date" {...form.register("dataUltimaInspecao", { valueAsDate: true })} />
                </div>
                <div>
                  <Label>Data Próxima Inspeção</Label>
                  <Input type="date" {...form.register("dataProximaInspecao", { valueAsDate: true })} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Estado</Label>
                  <Select value={form.watch("estado")} onValueChange={(v) => form.setValue("estado", v as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {estados.map((e) => (
                        <SelectItem key={e} value={e}>{e.replace(/_/g, " ").toUpperCase()}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Resultado</Label>
                  <Input {...form.register("resultado")} placeholder="Resultado da inspeção" />
                </div>
              </div>

              <div>
                <Label>Observações</Label>
                <Textarea {...form.register("observacoes")} placeholder="Observações" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Referência Relatório</Label>
                  <Input {...form.register("referenciaRelatorio")} placeholder="Referência do relatório" />
                </div>
                <div>
                  <Label>Número Certificado</Label>
                  <Input {...form.register("numeroCertificado")} placeholder="Número do certificado" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" {...form.register("obrigatoria")} id="obrigatoria" />
                <Label htmlFor="obrigatoria">Inspeção Obrigatória</Label>
              </div>

              <Button type="submit" className="w-full">{editingId ? "Atualizar" : "Criar"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <p>Carregando...</p>
      ) : (
        <div className="space-y-4">
          {inspecoes.map((inspecao: any) => (
            <Card key={inspecao.id} className={getStatusColor(inspecao.diasAteProximaInspecao)}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {getStatusIcon(inspecao.diasAteProximaInspecao)}
                      {inspecao.tipoInspecao?.replace(/_/g, " ").toUpperCase()}
                    </CardTitle>
                    <CardDescription>{inspecao.entidadeEmpresa}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(inspecao)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(inspecao.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="font-semibold">Técnico</p>
                    <p>{inspecao.tecnico || "-"}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Próxima Inspeção</p>
                    <p>{inspecao.dataProximaInspecao ? new Date(inspecao.dataProximaInspecao).toLocaleDateString() : "-"}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Dias até Inspeção</p>
                    <Badge variant={inspecao.diasAteProximaInspecao < 0 ? "destructive" : "default"}>
                      {inspecao.diasAteProximaInspecao || "-"} dias
                    </Badge>
                  </div>
                </div>
                {inspecao.observacoes && (
                  <div>
                    <p className="font-semibold">Observações</p>
                    <p>{inspecao.observacoes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
