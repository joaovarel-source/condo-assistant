import { useState } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, Clock, Plus, Trash2, Edit2 } from "lucide-react";

const categorias = [
  "Gás",
  "Elevadores",
  "SCIE Incêndio",
  "Eletricidade",
  "Carregamento VE",
  "AVAC/Ventilação",
  "Outros",
];

const estados = ["pendente", "concluida", "com_problemas"];

interface FormData {
  condominioId: number;
  categoria: string;
  entidadeEmpresa: string;
  tecnico: string;
  dataUltimaInspecao: string;
  dataProximaInspecao: string;
  estado: string;
  resultado: string;
  observacoes: string;
  referenciaRelatorio: string;
  numeroCertificado: string;
  obrigatoria: boolean;
}

const emptyForm: FormData = {
  condominioId: 0,
  categoria: "",
  entidadeEmpresa: "",
  tecnico: "",
  dataUltimaInspecao: "",
  dataProximaInspecao: "",
  estado: "pendente",
  resultado: "",
  observacoes: "",
  referenciaRelatorio: "",
  numeroCertificado: "",
  obrigatoria: false,
};

export default function Inspecoes() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<FormData>({ ...emptyForm });

  const { data: inspecoes = [], isLoading, refetch } = trpc.inspecoes.listar.useQuery();
  const { condominios } = useCondominios();
  const criarMutation = trpc.inspecoes.criar.useMutation();
  const atualizarMutation = trpc.inspecoes.atualizar.useMutation();
  const deletarMutation = trpc.inspecoes.deletar.useMutation();

  const setField = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = async () => {
    if (!formData.condominioId || formData.condominioId === 0) {
      toast.error("Selecione um condomínio");
      return;
    }
    if (!formData.categoria) {
      toast.error("Selecione uma categoria");
      return;
    }

    try {
      const payload: any = {
        condominioId: formData.condominioId,
        categoria: formData.categoria,
        estado: (formData.estado || "pendente") as "pendente" | "concluida" | "com_problemas",
        obrigatoria: formData.obrigatoria,
      };

      if (formData.entidadeEmpresa) payload.entidadeEmpresa = formData.entidadeEmpresa;
      if (formData.tecnico) payload.tecnico = formData.tecnico;
      if (formData.dataUltimaInspecao) payload.dataUltimaInspecao = formData.dataUltimaInspecao;
      if (formData.dataProximaInspecao) payload.dataProximaInspecao = formData.dataProximaInspecao;
      if (formData.resultado) payload.resultado = formData.resultado;
      if (formData.observacoes) payload.observacoes = formData.observacoes;
      if (formData.referenciaRelatorio) payload.referenciaRelatorio = formData.referenciaRelatorio;
      if (formData.numeroCertificado) payload.numeroCertificado = formData.numeroCertificado;

      if (editingId) {
        await atualizarMutation.mutateAsync({ id: editingId, ...payload });
        toast.success("Inspeção atualizada com sucesso");
      } else {
        await criarMutation.mutateAsync(payload);
        toast.success("Inspeção criada com sucesso");
      }
      setIsOpen(false);
      setEditingId(null);
      setFormData({ ...emptyForm });
      refetch();
    } catch (error: any) {
      console.error("Erro ao guardar inspeção:", error);
      toast.error(error.message || "Erro ao guardar inspeção");
    }
  };

  const handleEdit = (inspecao: any) => {
    setEditingId(inspecao.id);
    setFormData({
      condominioId: inspecao.condominioId,
      categoria: inspecao.categoria || "",
      entidadeEmpresa: inspecao.entidadeEmpresa || "",
      tecnico: inspecao.tecnico || "",
      dataUltimaInspecao: inspecao.dataUltimaInspecao ? String(inspecao.dataUltimaInspecao).substring(0, 10) : "",
      dataProximaInspecao: inspecao.dataProximaInspecao ? String(inspecao.dataProximaInspecao).substring(0, 10) : "",
      estado: inspecao.estado || "pendente",
      resultado: inspecao.resultado || "",
      observacoes: inspecao.observacoes || "",
      referenciaRelatorio: inspecao.referenciaRelatorio || "",
      numeroCertificado: inspecao.numeroCertificado || "",
      obrigatoria: inspecao.obrigatoria || false,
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
    if (!dias) return "bg-gray-100 text-gray-700";
    if (dias < 0) return "bg-red-100 text-red-700";
    if (dias < 30) return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  const getStatusIcon = (dias: number | null | undefined) => {
    if (!dias) return null;
    if (dias < 0) return <AlertCircle className="h-4 w-4 text-red-600" />;
    if (dias < 30) return <Clock className="h-4 w-4 text-yellow-600" />;
    return <CheckCircle2 className="h-4 w-4 text-green-600" />;
  };

  const estadoLabel = (estado: string) => {
    const labels: Record<string, string> = {
      pendente: "Pendente",
      concluida: "Concluída",
      com_problemas: "Com Problemas",
    };
    return labels[estado] || estado;
  };

  const filteredInspecoes = inspecoes.filter((i: any) =>
    i.categoria?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.tecnico?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.entidadeEmpresa?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCondominioNome = (condominioId: number) => {
    const c = condominios.find((c: any) => c.id === condominioId);
    return c ? (c as any).nome : `ID ${condominioId}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inspeções</h1>
          <p className="text-muted-foreground mt-2">Gestão de inspeções operacionais</p>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) { setEditingId(null); setFormData({ ...emptyForm }); }
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingId(null); setFormData({ ...emptyForm }); }}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Inspeção
            </Button>
          </DialogTrigger>
          <DialogContent className="w-full max-w-3xl mx-auto p-0">
            <DialogHeader className="px-6 pt-6">
              <DialogTitle>{editingId ? "Editar Inspeção" : "Nova Inspeção"}</DialogTitle>
            </DialogHeader>
            <div className="px-6 pb-6">
              <div className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
                {/* Dados Base */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm">Dados Base</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs font-medium">Condomínio *</Label>
                      <Select
                        value={formData.condominioId ? formData.condominioId.toString() : ""}
                        onValueChange={(val) => setField("condominioId", parseInt(val))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecionar condomínio" />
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

                    <div className="space-y-1">
                      <Label className="text-xs font-medium">Categoria *</Label>
                      <Select
                        value={formData.categoria}
                        onValueChange={(val) => setField("categoria", val)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecionar categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          {categorias.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs font-medium">Entidade/Empresa</Label>
                      <Input
                        className="w-full"
                        value={formData.entidadeEmpresa}
                        onChange={(e) => setField("entidadeEmpresa", e.target.value)}
                        placeholder="Ex: Empresa de Inspeção XYZ"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium">Técnico</Label>
                      <Input
                        className="w-full"
                        value={formData.tecnico}
                        onChange={(e) => setField("tecnico", e.target.value)}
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
                      <Label className="text-xs font-medium">Data Última Inspeção</Label>
                      <Input
                        className="w-full"
                        type="date"
                        value={formData.dataUltimaInspecao}
                        onChange={(e) => setField("dataUltimaInspecao", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium">Data Próxima Inspeção</Label>
                      <Input
                        className="w-full"
                        type="date"
                        value={formData.dataProximaInspecao}
                        onChange={(e) => setField("dataProximaInspecao", e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Estado e Resultado */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm">Estado e Resultado</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs font-medium">Estado</Label>
                      <Select
                        value={formData.estado}
                        onValueChange={(val) => setField("estado", val)}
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
                          checked={formData.obrigatoria}
                          onCheckedChange={(checked) => setField("obrigatoria", !!checked)}
                        />
                        <Label htmlFor="obrigatoria" className="text-xs font-medium cursor-pointer">
                          Inspeção Obrigatória
                        </Label>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Resultado</Label>
                    <Textarea
                      className="w-full"
                      value={formData.resultado}
                      onChange={(e) => setField("resultado", e.target.value)}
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
                      <Label className="text-xs font-medium">Referência Relatório</Label>
                      <Input
                        className="w-full"
                        value={formData.referenciaRelatorio}
                        onChange={(e) => setField("referenciaRelatorio", e.target.value)}
                        placeholder="Ex: REL-2024-001"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium">Número Certificado</Label>
                      <Input
                        className="w-full"
                        value={formData.numeroCertificado}
                        onChange={(e) => setField("numeroCertificado", e.target.value)}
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
                    value={formData.observacoes}
                    onChange={(e) => setField("observacoes", e.target.value)}
                    placeholder="Observações adicionais"
                    rows={2}
                  />
                </div>
              </div>

              {editingId && editingId > 0 && (
                <AnexosPdf modulo="inspecoes" registoId={editingId} condominioId={formData.condominioId || undefined} />
              )}

              <div className="flex gap-2 justify-end pt-6 border-t mt-6">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  type="button"
                  onClick={onSubmit}
                  disabled={criarMutation.isPending || atualizarMutation.isPending}
                >
                  {editingId ? "Atualizar" : "Criar"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Pesquisar por categoria, técnico ou empresa..."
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
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{inspecao.categoria}</h3>
                      <Badge variant="outline">{estadoLabel(inspecao.estado)}</Badge>
                      {inspecao.obrigatoria && <Badge variant="destructive" className="text-xs">Obrigatória</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {getCondominioNome(inspecao.condominioId)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {inspecao.entidadeEmpresa || "Sem empresa"} • {inspecao.tecnico || "Sem técnico"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${getStatusColor(inspecao.diasAteProximaInspecao)}`}>
                      {getStatusIcon(inspecao.diasAteProximaInspecao)}
                      {inspecao.diasAteProximaInspecao !== null ? `${inspecao.diasAteProximaInspecao} dias` : "Sem data"}
                    </span>
                  </div>
                </div>
                <div className="flex gap-4 mt-3 text-sm text-muted-foreground">
                  {inspecao.dataUltimaInspecao && (
                    <span><strong>Última:</strong> {new Date(inspecao.dataUltimaInspecao).toLocaleDateString("pt-PT")}</span>
                  )}
                  {inspecao.dataProximaInspecao && (
                    <span><strong>Próxima:</strong> {new Date(inspecao.dataProximaInspecao).toLocaleDateString("pt-PT")}</span>
                  )}
                </div>
                {inspecao.resultado && (
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                    <strong>Resultado:</strong> {inspecao.resultado}
                  </p>
                )}
                <div className="flex gap-2 pt-3">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(inspecao)}>
                    <Edit2 className="h-4 w-4 mr-1" /> Editar
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(inspecao.id)}>
                    <Trash2 className="h-4 w-4 mr-1" /> Eliminar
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
