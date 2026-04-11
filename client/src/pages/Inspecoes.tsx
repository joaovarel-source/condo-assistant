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
import { Checkbox } from "@/components/ui/checkbox";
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
          <DialogContent className="w-full max-w-3xl mx-auto p-0">
            <DialogHeader className="px-6 pt-6">
              <DialogTitle>{editingId ? "Editar Inspeção" : "Nova Inspeção"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="px-6 pb-6">
              <div className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                {/* Dados Base */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm">Dados Base</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="condominioId" className="text-xs font-medium">Condomínio *</Label>
                      <Select
                        value={form.watch("condominioId")?.toString() || ""}
                        onValueChange={(val) => form.setValue("condominioId", parseInt(val))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecionar condomínio" />
                        </SelectTrigger>
                        <SelectContent>
                          {condominios.map((c: any) => (
                            <SelectItem key={c.id} value={c.id.toString()}>
                              {c.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.condominioId && (
                        <p className="text-red-600 text-xs">{form.formState.errors.condominioId.message}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="tipoInspecao" className="text-xs font-medium">Tipo de Inspeção *</Label>
                      <Select
                        value={form.watch("tipoInspecao") || ""}
                        onValueChange={(val) => form.setValue("tipoInspecao", val as any)}
                      >
                        <SelectTrigger className="w-full">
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
                        <p className="text-red-600 text-xs">{form.formState.errors.tipoInspecao.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="entidadeEmpresa" className="text-xs font-medium">Entidade/Empresa</Label>
                      <Input
                        className="w-full"
                        {...form.register("entidadeEmpresa")}
                        placeholder="Ex: Empresa de Inspeção XYZ"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="tecnico" className="text-xs font-medium">Técnico</Label>
                      <Input
                        className="w-full"
                        {...form.register("tecnico")}
                        placeholder="Nome do técnico"
                      />
                    </div>
                  </div>
                </div>

                {/* Datas */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm">Datas</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="dataUltimaInspecao" className="text-xs font-medium">Data Última Inspeção</Label>
                      <Input
                        className="w-full"
                        type="date"
                        {...form.register("dataUltimaInspecao", {
                          setValueAs: (val) => val ? new Date(val) : undefined,
                        })}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="dataProximaInspecao" className="text-xs font-medium">Data Próxima Inspeção</Label>
                      <Input
                        className="w-full"
                        type="date"
                        {...form.register("dataProximaInspecao", {
                          setValueAs: (val) => val ? new Date(val) : undefined,
                        })}
                      />
                    </div>
                  </div>
                </div>

                {/* Estado e Resultado */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm">Estado e Resultado</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="estado" className="text-xs font-medium">Estado</Label>
                      <Select
                        value={form.watch("estado") || ""}
                        onValueChange={(val) => form.setValue("estado", val as any)}
                      >
                        <SelectTrigger className="w-full">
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

                    <div className="space-y-1 flex flex-col justify-end">
                      <div className="flex items-center gap-2 h-10">
                        <Checkbox
                          id="obrigatoria"
                          {...form.register("obrigatoria")}
                        />
                        <Label htmlFor="obrigatoria" className="text-xs font-medium cursor-pointer">
                          Inspeção Obrigatória
                        </Label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="resultado" className="text-xs font-medium">Resultado</Label>
                    <Textarea
                      className="w-full"
                      {...form.register("resultado")}
                      placeholder="Resultado da inspeção"
                      rows={2}
                    />
                  </div>
                </div>

                {/* Documentação */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm">Documentação</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="referenciaRelatorio" className="text-xs font-medium">Referência Relatório</Label>
                      <Input
                        className="w-full"
                        {...form.register("referenciaRelatorio")}
                        placeholder="Ex: REL-2024-001"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="numeroCertificado" className="text-xs font-medium">Número Certificado</Label>
                      <Input
                        className="w-full"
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
                    className="w-full"
                    {...form.register("observacoes")}
                    placeholder="Observações adicionais"
                    rows={2}
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-6 border-t mt-6">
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
                    <CardDescription className="mt-1">
                      {inspecao.entidadeEmpresa || "Sem empresa"} • {inspecao.tecnico || "Sem técnico"}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${getStatusColor(inspecao.diasAteProxima)}`}>
                      {getStatusIcon(inspecao.diasAteProxima)}
                      {inspecao.diasAteProxima !== null ? `${inspecao.diasAteProxima} dias` : "Sem data"}
                    </span>
                    <Badge variant="outline">{estadoLabel(inspecao.estado)}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {inspecao.dataUltimaInspecao && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Última:</strong> {new Date(inspecao.dataUltimaInspecao).toLocaleDateString("pt-PT")}
                  </p>
                )}
                {inspecao.dataProximaInspecao && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Próxima:</strong> {new Date(inspecao.dataProximaInspecao).toLocaleDateString("pt-PT")}
                  </p>
                )}
                {inspecao.resultado && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    <strong>Resultado:</strong> {inspecao.resultado}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(inspecao)}
                    className="flex-1"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(inspecao.id)}
                    className="flex-1"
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
