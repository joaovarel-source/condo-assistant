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

const tiposInspecao = ["gas", "elevadores", "scie_incendio", "eletricidade", "carregamento_ve", "avac_ventilacao", "outros"] as const;
const estados = ["pendente", "concluida", "com_problemas"];

const inspecaoSchema = z.object({
  condominioId: z.number().min(1, "Condomínio obrigatório"),
  tipoInspecao: z.enum(tiposInspecao),
  entidadeEmpresa: z.string().optional(),
  tecnico: z.string().optional(),
  dataUltimaInspecao: z.date().optional(),
  dataProximaInspecao: z.date().optional(),
  estado: z.enum(["pendente", "concluida", "com_problemas"] as const).optional(),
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
  const [searchTerm, setSearchTerm] = useState("");

  const { data: inspecoes = [], isLoading, refetch } = trpc.inspecoes.listar.useQuery();
  const { data: condominios = [] } = trpc.condominios.list.useQuery();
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

  const getStatusColor = (dias: number | null | undefined) => {
    if (!dias) return "bg-gray-100";
    if (dias < 0) return "bg-red-100";
    if (dias < 30) return "bg-yellow-100";
    return "bg-green-100";
  };

  const getStatusIcon = (dias: number | null | undefined) => {
    if (!dias) return null;
    if (dias < 0) return <AlertCircle className="h-4 w-4 text-red-600" />;
    if (dias < 30) return <Clock className="h-4 w-4 text-yellow-600" />;
    return <CheckCircle2 className="h-4 w-4 text-green-600" />;
  };

  const filteredInspecoes = inspecoes.filter((i: any) =>
    i.tipoInspecao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.tecnico?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.entidadeEmpresa?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const tipoLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      gas: "Gás",
      elevadores: "Elevadores",
      scie_incendio: "SCIE Incêndio",
      eletricidade: "Eletricidade",
      carregamento_ve: "Carregamento VE",
      avac_ventilacao: "AVAC/Ventilação",
      outros: "Outros",
    };
    return labels[tipo] || tipo;
  };

  const estadoLabel = (estado: string) => {
    const labels: Record<string, string> = {
      pendente: "Pendente",
      concluida: "Concluída",
      com_problemas: "Com Problemas",
    };
    return labels[estado] || estado;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inspeções</h1>
          <p className="text-muted-foreground mt-2">Gestão de inspeções operacionais</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingId(null); form.reset(); }}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Inspeção
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Inspeção" : "Nova Inspeção"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Dados Base */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Dados Base</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="condominioId">Condomínio *</Label>
                    <Select
                      value={form.watch("condominioId")?.toString() || ""}
                      onValueChange={(val) => form.setValue("condominioId", parseInt(val))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar condomínio" />
                      </SelectTrigger>
                      <SelectContent>
                        {condominios.map((c: any) => (
                          <SelectItem key={c.id} value={c.id.toString()}>
                            {c.name || c.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.condominioId && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.condominioId.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="tipoInspecao">Tipo de Inspeção *</Label>
                    <Select
                      value={form.watch("tipoInspecao") || ""}
                      onValueChange={(val) => form.setValue("tipoInspecao", val as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {tiposInspecao.map((tipo) => (
                          <SelectItem key={tipo} value={tipo}>
                            {tipoLabel(tipo)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.tipoInspecao && (
                      <p className="text-red-600 text-sm mt-1">{form.formState.errors.tipoInspecao.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="entidadeEmpresa">Entidade/Empresa</Label>
                    <Input
                      {...form.register("entidadeEmpresa")}
                      placeholder="Ex: Empresa de Inspeção XYZ"
                    />
                  </div>

                  <div>
                    <Label htmlFor="tecnico">Técnico</Label>
                    <Input
                      {...form.register("tecnico")}
                      placeholder="Nome do técnico"
                    />
                  </div>
                </div>
              </div>

              {/* Datas */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Datas</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dataUltimaInspecao">Data Última Inspeção</Label>
                    <Input
                      type="date"
                      {...form.register("dataUltimaInspecao", {
                        setValueAs: (val) => val ? new Date(val) : undefined,
                      })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="dataProximaInspecao">Data Próxima Inspeção</Label>
                    <Input
                      type="date"
                      {...form.register("dataProximaInspecao", {
                        setValueAs: (val) => val ? new Date(val) : undefined,
                      })}
                    />
                  </div>
                </div>
              </div>

              {/* Estado e Resultado */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Estado e Resultado</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="estado">Estado</Label>
                    <Select
                      value={form.watch("estado") || ""}
                      onValueChange={(val) => form.setValue("estado", val as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar estado" />
                      </SelectTrigger>
                      <SelectContent>
                        {estados.map((estado) => (
                          <SelectItem key={estado} value={estado}>
                            {estadoLabel(estado)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="obrigatoria">
                      <input
                        type="checkbox"
                        {...form.register("obrigatoria")}
                        className="mr-2"
                      />
                      Inspeção Obrigatória
                    </Label>
                  </div>
                </div>

                <div>
                  <Label htmlFor="resultado">Resultado</Label>
                  <Textarea
                    {...form.register("resultado")}
                    placeholder="Resultado da inspeção"
                    rows={3}
                  />
                </div>
              </div>

              {/* Documentação */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Documentação</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="referenciaRelatorio">Referência Relatório</Label>
                    <Input
                      {...form.register("referenciaRelatorio")}
                      placeholder="Ex: REL-2024-001"
                    />
                  </div>

                  <div>
                    <Label htmlFor="numeroCertificado">Número Certificado</Label>
                    <Input
                      {...form.register("numeroCertificado")}
                      placeholder="Ex: CERT-2024-001"
                    />
                  </div>
                </div>
              </div>

              {/* Observações */}
              <div className="space-y-3">
                <h3 className="font-semibold text-sm">Observações</h3>
                <Textarea
                  {...form.register("observacoes")}
                  placeholder="Observações adicionais"
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={criarMutation.isPending || atualizarMutation.isPending}>
                  {editingId ? "Atualizar" : "Criar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Pesquisar por tipo, técnico ou empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Listagem */}
      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Carregando inspeções...</p>
          </CardContent>
        </Card>
      ) : filteredInspecoes.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhuma inspeção encontrada</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredInspecoes.map((inspecao: any) => (
            <Card key={inspecao.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{tipoLabel(inspecao.tipoInspecao)}</CardTitle>
                    <CardDescription>
                      {inspecao.entidadeEmpresa && `${inspecao.entidadeEmpresa} • `}
                      {inspecao.tecnico && `Técnico: ${inspecao.tecnico}`}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {inspecao.estado && (
                      <Badge variant={inspecao.estado === "concluida" ? "default" : "secondary"}>
                        {estadoLabel(inspecao.estado)}
                      </Badge>
                    )}
                    {inspecao.obrigatoria && (
                      <Badge variant="destructive">Obrigatória</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {inspecao.dataUltimaInspecao && (
                    <div>
                      <p className="text-muted-foreground">Última Inspeção</p>
                      <p className="font-medium">{new Date(inspecao.dataUltimaInspecao).toLocaleDateString('pt-PT')}</p>
                    </div>
                  )}
                  {inspecao.dataProximaInspecao && (
                    <div className={`p-2 rounded ${getStatusColor(inspecao.diasAteProximaInspecao)}`}>
                      <p className="text-muted-foreground flex items-center gap-1">
                        {getStatusIcon(inspecao.diasAteProximaInspecao)}
                        Próxima Inspeção
                      </p>
                      <p className="font-medium">{new Date(inspecao.dataProximaInspecao).toLocaleDateString('pt-PT')}</p>
                      {inspecao.diasAteProximaInspecao !== null && (
                        <p className="text-xs mt-1">{inspecao.diasAteProximaInspecao} dias</p>
                      )}
                    </div>
                  )}
                </div>

                {inspecao.resultado && (
                  <div className="text-sm border-t pt-3">
                    <p className="text-muted-foreground">Resultado</p>
                    <p className="mt-1">{inspecao.resultado}</p>
                  </div>
                )}

                {inspecao.observacoes && (
                  <div className="text-sm border-t pt-3">
                    <p className="text-muted-foreground">Observações</p>
                    <p className="mt-1">{inspecao.observacoes}</p>
                  </div>
                )}

                <div className="flex gap-2 pt-3 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEdit(inspecao)}
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-red-600 hover:text-red-700"
                    onClick={() => handleDelete(inspecao.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Eliminar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
