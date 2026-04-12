import { useState } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useCondominios, formatCondominio } from "@/hooks/useCondominios";

interface ObraForm {
  condominioId: number;
  descricaoObra: string;
  localOcorrencia: string;
  estado: string;
  valorOrcamento: string;
  empresas: string;
  observacoes: string;
  dataPedidoOrcamentos: string;
  numeroOrcamento: string;
  dataOrcamentos: string;
  enviadoCondominosData: string;
  assembleiaSN: boolean;
  dataComunicacao: string;
  temEngenheiroCivil: boolean;
  dataAprovacaoOrcamento: string;
  dataInicioObra: string;
  horario: string;
  tipoComunicacao: string;
  dataTermino: string;
  dataPagamento: string;
  obs: string;
}

const emptyForm: ObraForm = {
  condominioId: 0,
  descricaoObra: "",
  localOcorrencia: "",
  estado: "proposta",
  valorOrcamento: "",
  empresas: "",
  observacoes: "",
  dataPedidoOrcamentos: "",
  numeroOrcamento: "",
  dataOrcamentos: "",
  enviadoCondominosData: "",
  assembleiaSN: false,
  dataComunicacao: "",
  temEngenheiroCivil: false,
  dataAprovacaoOrcamento: "",
  dataInicioObra: "",
  horario: "",
  tipoComunicacao: "",
  dataTermino: "",
  dataPagamento: "",
  obs: "",
};

export default function Obras() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ObraForm>({ ...emptyForm });
  const [searchTerm, setSearchTerm] = useState("");

  const { data: obras, isLoading, refetch } = trpc.obras.listar.useQuery();
  const { condominios } = useCondominios();
  const createMutation = trpc.obras.criar.useMutation();
  const updateMutation = trpc.obras.atualizar.useMutation();

  const set = (field: keyof ObraForm, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const fmtDate = (d: any) => {
    if (!d) return "";
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return "";
    return dt.toISOString().split("T")[0];
  };

  const condName = (id: number) => formatCondominio(id, condominios);

  const handleCreate = async () => {
    if (!form.condominioId || !form.descricaoObra) {
      alert("Condomínio e Descrição são obrigatórios");
      return;
    }
    try {
      await createMutation.mutateAsync({
        condominioId: form.condominioId,
        descricaoObra: form.descricaoObra,
        localOcorrencia: form.localOcorrencia || undefined,
        estado: (form.estado as any) || undefined,
        valorOrcamento: form.valorOrcamento || undefined,
        empresas: form.empresas || undefined,
        observacoes: form.observacoes || undefined,
        dataPedidoOrcamentos: form.dataPedidoOrcamentos || undefined,
        numeroOrcamento: form.numeroOrcamento || undefined,
        dataOrcamentos: form.dataOrcamentos || undefined,
        enviadoCondominosData: form.enviadoCondominosData || undefined,
        assembleiaSN: form.assembleiaSN,
        dataComunicacao: form.dataComunicacao || undefined,
        temEngenheiroCivil: form.temEngenheiroCivil,
        dataAprovacaoOrcamento: form.dataAprovacaoOrcamento || undefined,
        dataInicioObra: form.dataInicioObra || undefined,
        horario: form.horario || undefined,
        tipoComunicacao: form.tipoComunicacao || undefined,
        dataTermino: form.dataTermino || undefined,
        dataPagamento: form.dataPagamento || undefined,
        obs: form.obs || undefined,
      });
      setIsCreateOpen(false);
      setForm({ ...emptyForm });
      refetch();
    } catch (error: any) {
      console.error("Erro ao criar obra:", error.message);
      alert("Erro ao criar obra: " + error.message);
    }
  };

  const handleEdit = (obra: any) => {
    setEditId(obra.id);
    setForm({
      condominioId: obra.condominioId,
      descricaoObra: obra.descricaoObra || "",
      localOcorrencia: obra.localOcorrencia || "",
      estado: obra.estado || "proposta",
      valorOrcamento: obra.valorOrcamento ? String(obra.valorOrcamento) : "",
      empresas: obra.empresas || "",
      observacoes: obra.observacoes || "",
      dataPedidoOrcamentos: fmtDate(obra.dataPedidoOrcamentos),
      numeroOrcamento: obra.numeroOrcamento || "",
      dataOrcamentos: fmtDate(obra.dataOrcamentos),
      enviadoCondominosData: fmtDate(obra.enviadoCondominosData),
      assembleiaSN: obra.assembleiaSN || false,
      dataComunicacao: fmtDate(obra.dataComunicacao),
      temEngenheiroCivil: obra.temEngenheiroCivil || false,
      dataAprovacaoOrcamento: fmtDate(obra.dataAprovacaoOrcamento),
      dataInicioObra: fmtDate(obra.dataInicioObra),
      horario: obra.horario || "",
      tipoComunicacao: obra.tipoComunicacao || "",
      dataTermino: fmtDate(obra.dataTermino),
      dataPagamento: fmtDate(obra.dataPagamento),
      obs: obra.obs || "",
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!editId) return;
    try {
      await updateMutation.mutateAsync({
        id: editId,
        descricaoObra: form.descricaoObra || undefined,
        localOcorrencia: form.localOcorrencia || undefined,
        estado: (form.estado as any) || undefined,
        valorOrcamento: form.valorOrcamento || undefined,
        empresas: form.empresas || undefined,
        observacoes: form.observacoes || undefined,
        dataPedidoOrcamentos: form.dataPedidoOrcamentos || undefined,
        numeroOrcamento: form.numeroOrcamento || undefined,
        dataOrcamentos: form.dataOrcamentos || undefined,
        enviadoCondominosData: form.enviadoCondominosData || undefined,
        assembleiaSN: form.assembleiaSN,
        dataComunicacao: form.dataComunicacao || undefined,
        temEngenheiroCivil: form.temEngenheiroCivil,
        dataAprovacaoOrcamento: form.dataAprovacaoOrcamento || undefined,
        dataInicioObra: form.dataInicioObra || undefined,
        horario: form.horario || undefined,
        tipoComunicacao: form.tipoComunicacao || undefined,
        dataTermino: form.dataTermino || undefined,
        dataPagamento: form.dataPagamento || undefined,
        obs: form.obs || undefined,
      });
      setIsEditOpen(false);
      setEditId(null);
      setForm({ ...emptyForm });
      refetch();
    } catch (error: any) {
      console.error("Erro ao atualizar obra:", error.message);
      alert("Erro ao atualizar obra: " + error.message);
    }
  };

  const sortedObras = obras
    ?.filter((obra: any) =>
      !searchTerm ||
      condName(obra.condominioId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      obra.descricaoObra?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      obra.localOcorrencia?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  const renderForm = (isEdit: boolean) => (
    <div className="space-y-4">
      {!isEdit && (
        <div>
          <label className="block text-xs font-medium mb-1">Condomínio *</label>
          <select
            value={form.condominioId || ""}
            onChange={(e) => set("condominioId", Number(e.target.value))}
            className="w-full border rounded p-2 text-sm"
          >
            <option value="">Selecione um condomínio</option>
            {condominios.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Descrição da Obra *</label>
          <Input value={form.descricaoObra} onChange={(e) => set("descricaoObra", e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Local da Ocorrência</label>
          <Input value={form.localOcorrencia} onChange={(e) => set("localOcorrencia", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Estado</label>
          <select value={form.estado} onChange={(e) => set("estado", e.target.value)} className="w-full border rounded p-2 text-sm">
            <option value="proposta">Proposta</option>
            <option value="aprovada">Aprovada</option>
            <option value="em_execucao">Em Execução</option>
            <option value="concluida">Concluída</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Empresas</label>
          <Input value={form.empresas} onChange={(e) => set("empresas", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Valor Orçamento</label>
          <Input value={form.valorOrcamento} onChange={(e) => set("valorOrcamento", e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Nº Orçamento</label>
          <Input value={form.numeroOrcamento} onChange={(e) => set("numeroOrcamento", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Data Pedido Orçamentos</label>
          <Input type="date" value={form.dataPedidoOrcamentos} onChange={(e) => set("dataPedidoOrcamentos", e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Data Orçamentos</label>
          <Input type="date" value={form.dataOrcamentos} onChange={(e) => set("dataOrcamentos", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Enviado Condomínios Data</label>
          <Input type="date" value={form.enviadoCondominosData} onChange={(e) => set("enviadoCondominosData", e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Data Comunicação</label>
          <Input type="date" value={form.dataComunicacao} onChange={(e) => set("dataComunicacao", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Assembleia (S/N)</label>
          <select value={form.assembleiaSN ? "true" : "false"} onChange={(e) => set("assembleiaSN", e.target.value === "true")} className="w-full border rounded p-2 text-sm">
            <option value="false">Não</option>
            <option value="true">Sim</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Tem Engenheiro Civil</label>
          <select value={form.temEngenheiroCivil ? "true" : "false"} onChange={(e) => set("temEngenheiroCivil", e.target.value === "true")} className="w-full border rounded p-2 text-sm">
            <option value="false">Não</option>
            <option value="true">Sim</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Data Aprovação Orçamento</label>
          <Input type="date" value={form.dataAprovacaoOrcamento} onChange={(e) => set("dataAprovacaoOrcamento", e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Data Início Obra</label>
          <Input type="date" value={form.dataInicioObra} onChange={(e) => set("dataInicioObra", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Horário</label>
          <Input value={form.horario} onChange={(e) => set("horario", e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Tipo Comunicação</label>
          <Input value={form.tipoComunicacao} onChange={(e) => set("tipoComunicacao", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Data Término</label>
          <Input type="date" value={form.dataTermino} onChange={(e) => set("dataTermino", e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Data Pagamento</label>
          <Input type="date" value={form.dataPagamento} onChange={(e) => set("dataPagamento", e.target.value)} />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium mb-1">Observações</label>
        <Textarea value={form.observacoes} onChange={(e) => set("observacoes", e.target.value)} rows={2} />
      </div>

      <div>
        <label className="block text-xs font-medium mb-1">Obs (notas adicionais)</label>
        <Textarea value={form.obs} onChange={(e) => set("obs", e.target.value)} rows={2} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Obras</h1>
        <Button onClick={() => { setForm({ ...emptyForm }); setIsCreateOpen(true); }}>+ Nova Obra</Button>
      </div>

      <Input
        placeholder="Pesquisar por condomínio, descrição ou localização..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {isLoading ? (
        <div className="text-center py-8">Carregando obras...</div>
      ) : sortedObras.length === 0 ? (
        <div className="text-center py-8 text-gray-500">Nenhuma obra encontrada</div>
      ) : (
        <div className="space-y-3">
          {sortedObras.map((obra: any) => (
            <Card key={obra.id} className="p-4">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div>
                  <p className="text-xs text-gray-500">Condomínio</p>
                  <p className="text-sm font-semibold">{condName(obra.condominioId)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Descrição</p>
                  <p className="text-sm font-semibold">{obra.descricaoObra || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Local</p>
                  <p className="text-sm font-semibold">{obra.localOcorrencia || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Estado</p>
                  <p className="text-sm font-semibold">{obra.estado || "-"}</p>
                </div>
                <div className="flex items-end">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(obra)}>Editar</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Nova Obra</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-1">
            {renderForm(false)}
          </div>
          <div className="flex gap-2 justify-end pt-2 flex-shrink-0">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? "Criando..." : "Criar Obra"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Editar Obra</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-1">
            {renderForm(true)}
          </div>
          {editId && editId > 0 && (
            <AnexosPdf modulo="obras" registoId={editId} condominioId={form.condominioId || undefined} />
          )}
          <div className="flex gap-2 justify-end pt-2 flex-shrink-0">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancelar</Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Atualizando..." : "Atualizar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
