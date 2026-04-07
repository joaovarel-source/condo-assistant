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

const obrasSchema = z.object({
  condominioId: z.number(),
  descricaoObra: z.string().optional(),
  localOcorrencia: z.string().optional(),
  dataPedidoOrcamentos: z.date().optional(),
  empresas: z.string().optional(),
  valorOrcamento: z.string().optional(),
  numeroOrcamento: z.string().optional(),
  dataOrcamentos: z.date().optional(),
  enviadoCondominosData: z.date().optional(),
  assembleiaSN: z.boolean().optional(),
  dataComunicacao: z.date().optional(),
  temEngenheiroCivil: z.boolean().optional(),
  dataAprovacaoOrcamento: z.date().optional(),
  dataInicioObra: z.date().optional(),
  horario: z.string().optional(),
  tipoComunicacao: z.string().optional(),
  dataTermino: z.date().optional(),
  dataPagamento: z.date().optional(),
  observacoes: z.string().optional(),
});

type ObrasFormData = z.infer<typeof obrasSchema>;

export default function Obras() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedObra, setSelectedObra] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: obras, isLoading, refetch } = trpc.obras.listar.useQuery();
  const { data: condominios } = trpc.condominios.list.useQuery();
  const createMutation = trpc.obras.criar.useMutation();
  const getDetailQuery = trpc.obras.obterPorId.useQuery(selectedObra?.id || 0, {
    enabled: !!selectedObra?.id,
  });

  const { register, handleSubmit, reset } = useForm<ObrasFormData>({
    resolver: zodResolver(obrasSchema),
  });

  const onSubmit = async (data: ObrasFormData) => {
    try {
      const payload = {
        ...data,
        dataPedidoOrcamentos: data.dataPedidoOrcamentos ? new Date(data.dataPedidoOrcamentos) : undefined,
        dataOrcamentos: data.dataOrcamentos ? new Date(data.dataOrcamentos) : undefined,
        enviadoCondominosData: data.enviadoCondominosData ? new Date(data.enviadoCondominosData) : undefined,
        dataComunicacao: data.dataComunicacao ? new Date(data.dataComunicacao) : undefined,
        dataAprovacaoOrcamento: data.dataAprovacaoOrcamento ? new Date(data.dataAprovacaoOrcamento) : undefined,
        dataInicioObra: data.dataInicioObra ? new Date(data.dataInicioObra) : undefined,
        dataTermino: data.dataTermino ? new Date(data.dataTermino) : undefined,
        dataPagamento: data.dataPagamento ? new Date(data.dataPagamento) : undefined,
      };

      await createMutation.mutateAsync(payload);
      console.log("Obra criada com sucesso");
      setIsCreateOpen(false);
      reset();
      refetch();
    } catch (error: any) {
      console.error("Erro ao criar obra:", error.message);
    }
  };

  const sortedObras = obras
    ?.sort((a, b) => {
      const codeA = parseInt(a.condominioCode || "0") || 0;
      const codeB = parseInt(b.condominioCode || "0") || 0;
      return codeA - codeB;
    })
    .filter((obra) =>
      !searchTerm ||
      obra.condominioNome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      obra.descricaoObra?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      obra.localOcorrencia?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Obras</h1>
        <Button onClick={() => setIsCreateOpen(true)}>+ Nova Obra</Button>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Pesquisar por condomínio, descrição ou localização..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-8">Carregando obras...</div>
      ) : sortedObras.length === 0 ? (
        <div className="text-center py-8 text-gray-500">Nenhuma obra encontrada</div>
      ) : (
        <div className="space-y-4">
          {sortedObras.map((obra) => (
            <Card key={obra.id} className="p-4 cursor-pointer hover:bg-gray-50" onClick={() => setSelectedObra(obra)}>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                  <p className="text-sm text-gray-600">Condomínio</p>
                  <p className="font-semibold">{obra.condominioNome || `Cond. ${obra.condominioId}`}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Local</p>
                  <p className="font-semibold">{obra.localOcorrencia || obra.localIntervencao || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Descrição</p>
                  <p className="font-semibold">{obra.descricaoObra || obra.descricao || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Estado</p>
                  <p className="font-semibold">{obra.estado || "-"}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nova Obra</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Condomínio *</label>
              <select {...register("condominioId", { valueAsNumber: true })} className="w-full border rounded p-2">
                <option value="">Selecione um condomínio</option>
                {condominios
                  ?.sort((a, b) => {
                    const codeA = parseInt(a.code || "0") || 0;
                    const codeB = parseInt(b.code || "0") || 0;
                    return codeA - codeB;
                  })
                  .map((cond) => (
                    <option key={cond.id} value={cond.id}>
                      {cond.code} - {cond.nome}
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Descrição da Obra</label>
                <Input {...register("descricaoObra")} placeholder="Descrição" />
              </div>
              <div>
                <label className="block text-sm font-medium">Local da Ocorrência</label>
                <Input {...register("localOcorrencia")} placeholder="Local" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Data Pedido Orçamentos</label>
                <Input {...register("dataPedidoOrcamentos")} type="date" />
              </div>
              <div>
                <label className="block text-sm font-medium">Empresas</label>
                <Input {...register("empresas")} placeholder="Empresas" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Valor Orçamento</label>
                <Input {...register("valorOrcamento")} placeholder="Valor" />
              </div>
              <div>
                <label className="block text-sm font-medium">Número Orçamento</label>
                <Input {...register("numeroOrcamento")} placeholder="Número" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Data Orçamentos</label>
                <Input {...register("dataOrcamentos")} type="date" />
              </div>
              <div>
                <label className="block text-sm font-medium">Enviado Condomínios Data</label>
                <Input {...register("enviadoCondominosData")} type="date" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Assembleia (S/N)</label>
                <select {...register("assembleiaSN", { valueAsBoolean: true })} className="w-full border rounded p-2">
                  <option value="">Selecione</option>
                  <option value="true">Sim</option>
                  <option value="false">Não</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium">Data Comunicação</label>
                <Input {...register("dataComunicacao")} type="date" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Tem Engenheiro Civil</label>
                <select {...register("temEngenheiroCivil", { valueAsBoolean: true })} className="w-full border rounded p-2">
                  <option value="">Selecione</option>
                  <option value="true">Sim</option>
                  <option value="false">Não</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium">Data Aprovação Orçamento</label>
                <Input {...register("dataAprovacaoOrcamento")} type="date" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Data Início Obra</label>
                <Input {...register("dataInicioObra")} type="date" />
              </div>
              <div>
                <label className="block text-sm font-medium">Horário</label>
                <Input {...register("horario")} placeholder="Horário" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Tipo Comunicação</label>
                <Input {...register("tipoComunicacao")} placeholder="Tipo" />
              </div>
              <div>
                <label className="block text-sm font-medium">Data Término</label>
                <Input {...register("dataTermino")} type="date" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium">Data Pagamento</label>
              <Input {...register("dataPagamento")} type="date" />
            </div>

            <div>
              <label className="block text-sm font-medium">Observações</label>
              <Textarea {...register("observacoes")} placeholder="Observações" rows={3} />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                Criar Obra
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      {selectedObra && getDetailQuery.data && (
        <Dialog open={!!selectedObra} onOpenChange={() => setSelectedObra(null)}>
          <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
            <DialogHeader>
              <DialogTitle>Detalhe da Obra</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Dados Base */}
              <div>
                <h3 className="font-bold mb-2">Dados Base</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Condomínio</p>
                    <p className="font-semibold">{getDetailQuery.data.condominioNome}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Local Ocorrência</p>
                    <p className="font-semibold">{getDetailQuery.data.localOcorrencia || "-"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-600">Descrição da Obra</p>
                    <p className="font-semibold">{getDetailQuery.data.descricaoObra || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Orçamentos */}
              <div>
                <h3 className="font-bold mb-2">Orçamentos</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Data Pedido</p>
                    <p className="font-semibold">{getDetailQuery.data.dataPedidoOrcamentos ? new Date(getDetailQuery.data.dataPedidoOrcamentos).toLocaleDateString() : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Empresas</p>
                    <p className="font-semibold">{getDetailQuery.data.empresas || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Valor</p>
                    <p className="font-semibold">{getDetailQuery.data.valorOrcamento || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Número</p>
                    <p className="font-semibold">{getDetailQuery.data.numeroOrcamento || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data Orçamentos</p>
                    <p className="font-semibold">{getDetailQuery.data.dataOrcamentos ? new Date(getDetailQuery.data.dataOrcamentos).toLocaleDateString() : "-"}</p>
                  </div>
                </div>
              </div>

              {/* Comunicação e Aprovação */}
              <div>
                <h3 className="font-bold mb-2">Comunicação e Aprovação</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Enviado Condomínios</p>
                    <p className="font-semibold">{getDetailQuery.data.enviadoCondominosData ? new Date(getDetailQuery.data.enviadoCondominosData).toLocaleDateString() : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Assembleia</p>
                    <p className="font-semibold">{getDetailQuery.data.assembleiaSN ? "Sim" : "Não"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data Comunicação</p>
                    <p className="font-semibold">{getDetailQuery.data.dataComunicacao ? new Date(getDetailQuery.data.dataComunicacao).toLocaleDateString() : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Engenheiro Civil</p>
                    <p className="font-semibold">{getDetailQuery.data.temEngenheiroCivil ? "Sim" : "Não"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data Aprovação</p>
                    <p className="font-semibold">{getDetailQuery.data.dataAprovacaoOrcamento ? new Date(getDetailQuery.data.dataAprovacaoOrcamento).toLocaleDateString() : "-"}</p>
                  </div>
                </div>
              </div>

              {/* Execução */}
              <div>
                <h3 className="font-bold mb-2">Execução</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Data Início</p>
                    <p className="font-semibold">{getDetailQuery.data.dataInicioObra ? new Date(getDetailQuery.data.dataInicioObra).toLocaleDateString() : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Horário</p>
                    <p className="font-semibold">{getDetailQuery.data.horario || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Tipo Comunicação</p>
                    <p className="font-semibold">{getDetailQuery.data.tipoComunicacao || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data Término</p>
                    <p className="font-semibold">{getDetailQuery.data.dataTermino ? new Date(getDetailQuery.data.dataTermino).toLocaleDateString() : "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data Pagamento</p>
                    <p className="font-semibold">{getDetailQuery.data.dataPagamento ? new Date(getDetailQuery.data.dataPagamento).toLocaleDateString() : "-"}</p>
                  </div>
                </div>
              </div>

              {/* Observações */}
              <div>
                <h3 className="font-bold mb-2">Observações</h3>
                <p className="text-sm">{getDetailQuery.data.observacoes || "-"}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
