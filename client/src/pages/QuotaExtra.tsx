import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";

const quotaExtraSchema = z.object({
  condominioId: z.number(),
  descricao: z.string(),
  motivo: z.string().optional(),
  valorTotal: z.string().or(z.number()),
  valorPorFracao: z.string().or(z.number()).optional(),
  numeroPrestacoes: z.number().optional(),
  valorPrestacao: z.string().or(z.number()).optional(),
  dataInicio: z.string().optional(),
  dataFim: z.string().optional(),
  dataAprovacao: z.string().optional(),
  assembleiaId: z.number().optional(),
  estado: z.enum(["ativa", "concluida", "suspensa", "anulada"]).default("ativa"),
  observacoes: z.string().optional(),
});

type QuotaExtraFormData = z.infer<typeof quotaExtraSchema>;

export default function QuotaExtra() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedQuota, setSelectedQuota] = useState<any>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: quotas, isLoading, refetch } = trpc.quotaExtra.listar.useQuery();
  const { data: condominios } = trpc.condominios.list.useQuery();
  const createMutation = trpc.quotaExtra.criar.useMutation();
  const updateMutation = trpc.quotaExtra.atualizar.useMutation();
  const getDetailQuery = trpc.quotaExtra.obterPorId.useQuery(selectedQuota?.id || 0, {
    enabled: !!selectedQuota?.id,
  });

  const { register, handleSubmit, reset, setValue } = useForm<QuotaExtraFormData>({
    resolver: zodResolver(quotaExtraSchema),
  });

  const onSubmit = async (data: QuotaExtraFormData) => {
    try {
      if (isEditMode && selectedQuota?.id) {
        await updateMutation.mutateAsync({
          id: selectedQuota.id,
          ...data,
        });
        console.log("Quota Extra atualizada com sucesso");
      } else {
        await createMutation.mutateAsync(data);
        console.log("Quota Extra criada com sucesso");
      }
      setIsCreateOpen(false);
      setIsEditMode(false);
      reset();
      refetch();
    } catch (error: any) {
      console.error("Erro:", error.message);
    }
  };

  const handleEdit = (quota: any) => {
    setSelectedQuota(quota);
    setIsEditMode(true);
    setIsCreateOpen(true);
    setValue("condominioId", quota.condominioId);
    setValue("descricao", quota.descricao || "");
    setValue("motivo", quota.motivo || "");
    setValue("valorTotal", quota.valorTotal || "");
    setValue("valorPorFracao", quota.valorPorFracao || "");
    setValue("numeroPrestacoes", quota.numeroPrestacoes || undefined);
    setValue("valorPrestacao", quota.valorPrestacao || "");
    setValue("dataInicio", quota.dataInicio ? new Date(quota.dataInicio).toISOString().split('T')[0] : "");
    setValue("dataFim", quota.dataFim ? new Date(quota.dataFim).toISOString().split('T')[0] : "");
    setValue("dataAprovacao", quota.dataAprovacao ? new Date(quota.dataAprovacao).toISOString().split('T')[0] : "");
    setValue("assembleiaId", quota.assembleiaId || undefined);
    setValue("estado", quota.estado || "ativa");
    setValue("observacoes", quota.observacoes || "");
  };

  // Sort by condominio name
  const sortedQuotas = quotas
    ?.sort((a, b) => {
      const condA = condominios?.find(c => c.id === a.condominioId)?.nome || "";
      const condB = condominios?.find(c => c.id === b.condominioId)?.nome || "";
      return condA.localeCompare(condB);
    })
    .filter((quota) => {
      const condName = condominios?.find(c => c.id === quota.condominioId)?.nome || "";
      return !searchTerm ||
      condName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quota.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quota.motivo?.toLowerCase().includes(searchTerm.toLowerCase());
    }) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Quota Extra</h1>
        <Button onClick={() => {
          setIsEditMode(false);
          setSelectedQuota(null);
          reset();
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
                  <p className="font-semibold">{condominios?.find(c => c.id === quota.condominioId)?.nome || `Cond. ${quota.condominioId}`}</p>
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
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Editar Quota Extra" : "Nova Quota Extra"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Condomínio *</label>
              <select {...register("condominioId", { valueAsNumber: true })} className="w-full border rounded p-2">
                <option value="">Selecione um condomínio</option>
                {condominios
                  ?.sort((a, b) => {
                    return (a.nome || "").localeCompare(b.nome || "");
                  })
                  .map((cond) => (
                    <option key={cond.id} value={cond.id}>
                      {cond.nome}
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Descrição *</label>
                <Input {...register("descricao")} placeholder="Descrição" />
              </div>
              <div>
                <label className="block text-sm font-medium">Motivo</label>
                <Input {...register("motivo")} placeholder="Motivo" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Valor Total *</label>
                <Input {...register("valorTotal")} placeholder="0.00" type="number" step="0.01" />
              </div>
              <div>
                <label className="block text-sm font-medium">Valor por Fração</label>
                <Input {...register("valorPorFracao")} placeholder="0.00" type="number" step="0.01" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Número de Prestações</label>
                <Input {...register("numeroPrestacoes", { valueAsNumber: true })} placeholder="1" type="number" />
              </div>
              <div>
                <label className="block text-sm font-medium">Valor da Prestação</label>
                <Input {...register("valorPrestacao")} placeholder="0.00" type="number" step="0.01" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Data de Início</label>
                <Input {...register("dataInicio")} type="date" />
              </div>
              <div>
                <label className="block text-sm font-medium">Data de Fim</label>
                <Input {...register("dataFim")} type="date" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Data de Aprovação</label>
                <Input {...register("dataAprovacao")} type="date" />
              </div>
              <div>
                <label className="block text-sm font-medium">Estado</label>
                <select {...register("estado")} className="w-full border rounded p-2">
                  <option value="ativa">Ativa</option>
                  <option value="concluida">Concluída</option>
                  <option value="suspensa">Suspensa</option>
                  <option value="anulada">Anulada</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium">Observações</label>
              <Textarea {...register("observacoes")} placeholder="Observações" rows={3} />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => {
                setIsCreateOpen(false);
                setIsEditMode(false);
                reset();
              }}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {isEditMode ? "Atualizar" : "Criar"} Quota Extra
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      {selectedQuota && getDetailQuery.data && (
        <Dialog open={!!selectedQuota && !isEditMode} onOpenChange={() => setSelectedQuota(null)}>
          <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
            <DialogHeader>
              <DialogTitle>Detalhe da Quota Extra</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Identificação Base */}
              <div>
                <h3 className="font-bold mb-2">Identificação Base</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Condomínio</p>
                    <p className="font-semibold">{condominios?.find(c => c.id === getDetailQuery.data.condominioId)?.nome || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Descrição</p>
                    <p className="font-semibold">{getDetailQuery.data.descricao}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-600">Motivo</p>
                    <p className="font-semibold">{getDetailQuery.data.motivo || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Valores e Periodicidade */}
              <div>
                <h3 className="font-bold mb-2">Valores e Periodicidade</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Valor Total</p>
                    <p className="font-semibold">€{parseFloat(getDetailQuery.data.valorTotal || "0").toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Valor por Fração</p>
                    <p className="font-semibold">{getDetailQuery.data.valorPorFracao ? `€${parseFloat(getDetailQuery.data.valorPorFracao).toFixed(2)}` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Número de Prestações</p>
                    <p className="font-semibold">{getDetailQuery.data.numeroPrestacoes || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Valor da Prestação</p>
                    <p className="font-semibold">{getDetailQuery.data.valorPrestacao ? `€${parseFloat(getDetailQuery.data.valorPrestacao).toFixed(2)}` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data de Início</p>
                    <p className="font-semibold">{getDetailQuery.data.dataInicio ? new Date(getDetailQuery.data.dataInicio).toLocaleDateString('pt-PT') : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data de Fim</p>
                    <p className="font-semibold">{getDetailQuery.data.dataFim ? new Date(getDetailQuery.data.dataFim).toLocaleDateString('pt-PT') : "-"}</p>
                  </div>
                </div>
              </div>

              {/* Aprovação e Contexto */}
              <div>
                <h3 className="font-bold mb-2">Aprovação e Contexto</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Data de Aprovação</p>
                    <p className="font-semibold">{getDetailQuery.data.dataAprovacao ? new Date(getDetailQuery.data.dataAprovacao).toLocaleDateString('pt-PT') : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Assembleia Associada</p>
                    <p className="font-semibold">{getDetailQuery.data.assembleiaId || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Estado e Observações */}
              <div>
                <h3 className="font-bold mb-2">Estado e Observações</h3>
                <div className="text-sm">
                  <p className="text-gray-600">Estado</p>
                  <p className="font-semibold mb-4">{getDetailQuery.data.estado}</p>
                  <p className="text-gray-600">Observações</p>
                  <p className="font-semibold whitespace-pre-wrap">{getDetailQuery.data.observacoes || "-"}</p>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setSelectedQuota(null)}>
                  Fechar
                </Button>
                <Button onClick={() => handleEdit(getDetailQuery.data)}>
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
