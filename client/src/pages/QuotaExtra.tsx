import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface FormData {
  condominioId: number;
  descricao: string;
  motivo: string;
  valorTotal: string;
  valorPorFracao: string;
  numeroPrestacoes: number | undefined;
  valorPrestacao: string;
  dataInicio: string;
  dataFim: string;
  dataAprovacao: string;
  assembleiaId: number | undefined;
  estado: "ativa" | "concluida" | "suspensa" | "anulada";
  observacoes: string;
}

const emptyForm: FormData = {
  condominioId: 0,
  descricao: "",
  motivo: "",
  valorTotal: "",
  valorPorFracao: "",
  numeroPrestacoes: undefined,
  valorPrestacao: "",
  dataInicio: "",
  dataFim: "",
  dataAprovacao: "",
  assembleiaId: undefined,
  estado: "ativa",
  observacoes: "",
};

export default function QuotaExtra() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedQuota, setSelectedQuota] = useState<any>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<FormData>({ ...emptyForm });

  const { data: quotas, isLoading, refetch } = trpc.quotaExtra.listar.useQuery();
  const { data: condominios } = trpc.condominios.list.useQuery();
  const createMutation = trpc.quotaExtra.criar.useMutation();
  const updateMutation = trpc.quotaExtra.atualizar.useMutation();

  const setField = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = async () => {
    if (!formData.condominioId || formData.condominioId === 0) {
      toast.error("Selecione um condomínio");
      return;
    }
    if (!formData.descricao.trim()) {
      toast.error("Preencha a descrição");
      return;
    }
    if (!formData.valorTotal) {
      toast.error("Preencha o valor total");
      return;
    }

    try {
      const payload: any = {
        condominioId: formData.condominioId,
        descricao: formData.descricao,
        valorTotal: formData.valorTotal,
        estado: formData.estado || "ativa",
      };

      if (formData.motivo) payload.motivo = formData.motivo;
      if (formData.valorPorFracao) payload.valorPorFracao = formData.valorPorFracao;
      if (formData.numeroPrestacoes) payload.numeroPrestacoes = formData.numeroPrestacoes;
      if (formData.valorPrestacao) payload.valorPrestacao = formData.valorPrestacao;
      if (formData.dataInicio) payload.dataInicio = formData.dataInicio;
      if (formData.dataFim) payload.dataFim = formData.dataFim;
      if (formData.dataAprovacao) payload.dataAprovacao = formData.dataAprovacao;
      if (formData.assembleiaId) payload.assembleiaId = formData.assembleiaId;
      if (formData.observacoes) payload.observacoes = formData.observacoes;

      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, ...payload });
        toast.success("Quota Extra atualizada com sucesso");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Quota Extra criada com sucesso");
      }
      setIsCreateOpen(false);
      setEditingId(null);
      setFormData({ ...emptyForm });
      refetch();
    } catch (error: any) {
      console.error("Erro:", error.message);
      toast.error(error.message || "Erro ao guardar quota extra");
    }
  };

  const handleEdit = (quota: any) => {
    setEditingId(quota.id);
    setFormData({
      condominioId: quota.condominioId,
      descricao: quota.descricao || "",
      motivo: quota.motivo || "",
      valorTotal: quota.valorTotal || "",
      valorPorFracao: quota.valorPorFracao || "",
      numeroPrestacoes: quota.numeroPrestacoes || undefined,
      valorPrestacao: quota.valorPrestacao || "",
      dataInicio: quota.dataInicio ? String(quota.dataInicio).substring(0, 10) : "",
      dataFim: quota.dataFim ? String(quota.dataFim).substring(0, 10) : "",
      dataAprovacao: quota.dataAprovacao ? String(quota.dataAprovacao).substring(0, 10) : "",
      assembleiaId: quota.assembleiaId || undefined,
      estado: quota.estado || "ativa",
      observacoes: quota.observacoes || "",
    });
    setSelectedQuota(null);
    setIsCreateOpen(true);
  };

  const getCondominioNome = (condominioId: number) => {
    const c = condominios?.find((c: any) => c.id === condominioId);
    return c ? (c as any).nome : `Cond. ${condominioId}`;
  };

  const sortedCondominios = condominios
    ?.slice()
    .sort((a: any, b: any) => (a.nome || "").localeCompare(b.nome || "")) || [];

  const sortedQuotas = quotas
    ?.slice()
    .sort((a, b) => {
      const condA = getCondominioNome(a.condominioId);
      const condB = getCondominioNome(b.condominioId);
      return condA.localeCompare(condB);
    })
    .filter((quota) => {
      const condName = getCondominioNome(quota.condominioId);
      return !searchTerm ||
        condName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (quota.descricao || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (quota.motivo || "").toLowerCase().includes(searchTerm.toLowerCase());
    }) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Quota Extra</h1>
        <Button onClick={() => {
          setEditingId(null);
          setSelectedQuota(null);
          setFormData({ ...emptyForm });
          setIsCreateOpen(true);
        }}>+ Nova Quota Extra</Button>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Pesquisar por condomínio, descrição ou motivo..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-8">Carregando quotas extra...</div>
      ) : sortedQuotas.length === 0 ? (
        <div className="text-center py-8 text-gray-500">Nenhuma quota extra encontrada</div>
      ) : (
        <div className="space-y-4">
          {sortedQuotas.map((quota) => (
            <Card key={quota.id} className="p-4 cursor-pointer hover:bg-gray-50" onClick={() => setSelectedQuota(quota)}>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
                <div>
                  <p className="text-sm text-gray-600">Condomínio</p>
                  <p className="font-semibold">{getCondominioNome(quota.condominioId)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Descrição</p>
                  <p className="font-semibold">{quota.descricao || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Motivo</p>
                  <p className="font-semibold">{quota.motivo || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Valor Total</p>
                  <p className="font-semibold">€{parseFloat(quota.valorTotal || "0").toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Prestações</p>
                  <p className="font-semibold">{quota.numeroPrestacoes || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Estado</p>
                  <p className="font-semibold">{quota.estado || "-"}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setEditingId(null);
          setFormData({ ...emptyForm });
        }
      }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Quota Extra" : "Nova Quota Extra"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Condomínio *</label>
              <select
                value={formData.condominioId ? String(formData.condominioId) : ""}
                onChange={(e) => setField("condominioId", parseInt(e.target.value) || 0)}
                className="w-full border rounded p-2"
              >
                <option value="">Selecione um condomínio</option>
                {sortedCondominios.map((cond: any) => (
                  <option key={cond.id} value={String(cond.id)}>
                    {cond.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Descrição *</label>
                <Input
                  value={formData.descricao}
                  onChange={(e) => setField("descricao", e.target.value)}
                  placeholder="Descrição"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Motivo</label>
                <Input
                  value={formData.motivo}
                  onChange={(e) => setField("motivo", e.target.value)}
                  placeholder="Motivo"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Valor Total *</label>
                <Input
                  value={formData.valorTotal}
                  onChange={(e) => setField("valorTotal", e.target.value)}
                  placeholder="0.00"
                  type="number"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Valor por Fração</label>
                <Input
                  value={formData.valorPorFracao}
                  onChange={(e) => setField("valorPorFracao", e.target.value)}
                  placeholder="0.00"
                  type="number"
                  step="0.01"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Número de Prestações</label>
                <Input
                  value={formData.numeroPrestacoes ?? ""}
                  onChange={(e) => setField("numeroPrestacoes", e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="1"
                  type="number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Valor da Prestação</label>
                <Input
                  value={formData.valorPrestacao}
                  onChange={(e) => setField("valorPrestacao", e.target.value)}
                  placeholder="0.00"
                  type="number"
                  step="0.01"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Data de Início</label>
                <Input
                  value={formData.dataInicio}
                  onChange={(e) => setField("dataInicio", e.target.value)}
                  type="date"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Data de Fim</label>
                <Input
                  value={formData.dataFim}
                  onChange={(e) => setField("dataFim", e.target.value)}
                  type="date"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Data de Aprovação</label>
                <Input
                  value={formData.dataAprovacao}
                  onChange={(e) => setField("dataAprovacao", e.target.value)}
                  type="date"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Estado</label>
                <select
                  value={formData.estado}
                  onChange={(e) => setField("estado", e.target.value)}
                  className="w-full border rounded p-2"
                >
                  <option value="ativa">Ativa</option>
                  <option value="concluida">Concluída</option>
                  <option value="suspensa">Suspensa</option>
                  <option value="anulada">Anulada</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Observações</label>
              <Textarea
                value={formData.observacoes}
                onChange={(e) => setField("observacoes", e.target.value)}
                placeholder="Observações"
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => {
                setIsCreateOpen(false);
                setEditingId(null);
                setFormData({ ...emptyForm });
              }}>
                Cancelar
              </Button>
              <Button onClick={onSubmit} disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? "Atualizar" : "Criar"} Quota Extra
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      {selectedQuota && !isCreateOpen && (
        <Dialog open={!!selectedQuota} onOpenChange={() => setSelectedQuota(null)}>
          <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
            <DialogHeader>
              <DialogTitle>Detalhe da Quota Extra</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div>
                <h3 className="font-bold mb-2">Identificação Base</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Condomínio</p>
                    <p className="font-semibold">{getCondominioNome(selectedQuota.condominioId)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Descrição</p>
                    <p className="font-semibold">{selectedQuota.descricao || "-"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-600">Motivo</p>
                    <p className="font-semibold">{selectedQuota.motivo || "-"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-2">Valores e Periodicidade</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Valor Total</p>
                    <p className="font-semibold">€{parseFloat(selectedQuota.valorTotal || "0").toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Valor por Fração</p>
                    <p className="font-semibold">{selectedQuota.valorPorFracao ? `€${parseFloat(selectedQuota.valorPorFracao).toFixed(2)}` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Número de Prestações</p>
                    <p className="font-semibold">{selectedQuota.numeroPrestacoes || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Valor da Prestação</p>
                    <p className="font-semibold">{selectedQuota.valorPrestacao ? `€${parseFloat(selectedQuota.valorPrestacao).toFixed(2)}` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data de Início</p>
                    <p className="font-semibold">{selectedQuota.dataInicio ? new Date(selectedQuota.dataInicio).toLocaleDateString('pt-PT') : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data de Fim</p>
                    <p className="font-semibold">{selectedQuota.dataFim ? new Date(selectedQuota.dataFim).toLocaleDateString('pt-PT') : "-"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-2">Aprovação e Contexto</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Data de Aprovação</p>
                    <p className="font-semibold">{selectedQuota.dataAprovacao ? new Date(selectedQuota.dataAprovacao).toLocaleDateString('pt-PT') : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Assembleia Associada</p>
                    <p className="font-semibold">{selectedQuota.assembleiaId || "-"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-2">Estado e Observações</h3>
                <div className="text-sm">
                  <p className="text-gray-600">Estado</p>
                  <p className="font-semibold mb-4">{selectedQuota.estado || "-"}</p>
                  <p className="text-gray-600">Observações</p>
                  <p className="font-semibold whitespace-pre-wrap">{selectedQuota.observacoes || "-"}</p>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setSelectedQuota(null)}>
                  Fechar
                </Button>
                <Button onClick={() => handleEdit(selectedQuota)}>
                  Editar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
