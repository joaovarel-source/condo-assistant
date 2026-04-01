import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Wrench, Search, Edit2, Trash2 } from "lucide-react";
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

const obraSchema = z.object({
  condominioId: z.string().min(1, "Condomínio é obrigatório"),
  localOcorrencia: z.string().optional(),
  descricaoObra: z.string().min(1, "Descrição é obrigatória"),
  dataPedidoOrcamentos: z.string().optional(),
  empresas: z.string().optional(),
  valorOrcamento: z.string().optional(),
  numeroOrcamento: z.string().optional(),
  estado: z.enum(['proposta', 'aprovada', 'em_execucao', 'concluida', 'cancelada']).optional(),
  dataOrcamentos: z.string().optional(),
  enviadoCondominosData: z.string().optional(),
  assembleiaSN: z.boolean().optional(),
  dataComunicacao: z.string().optional(),
  temEngenheiroCivil: z.boolean().optional(),
  dataAprovacaoOrcamento: z.string().optional(),
  dataInicioObra: z.string().optional(),
  horario: z.string().optional(),
  tipoComunicacao: z.string().optional(),
  dataTermino: z.string().optional(),
  dataPagamento: z.string().optional(),
  observacoes: z.string().optional(),
  obs: z.string().optional(),
});

type ObraFormData = z.infer<typeof obraSchema>;

export default function Obras() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewObra, setShowNewObra] = useState(false);
  const [selectedObra, setSelectedObra] = useState<any>(null);
  const [editingObra, setEditingObra] = useState<any>(null);

  const { data: obras = [], isLoading, refetch } = trpc.obras.listar.useQuery();
  const { data: condominios = [] } = trpc.condominios.list.useQuery();

  const criarMutation = trpc.obras.criar.useMutation({
    onSuccess: () => {
      toast.success("Obra criada com sucesso");
      setShowNewObra(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao criar obra: ${error.message}`);
    },
  });

  const atualizarMutation = trpc.obras.atualizar.useMutation({
    onSuccess: () => {
      toast.success("Obra atualizada com sucesso");
      setEditingObra(null);
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar obra: ${error.message}`);
    },
  });

  const deletarMutation = trpc.obras.deletar.useMutation({
    onSuccess: () => {
      toast.success("Obra eliminada com sucesso");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao eliminar obra: ${error.message}`);
    },
  });

  const filteredObras = useMemo(() => {
    return obras.filter((o: any) =>
      o.descricaoObra?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.localOcorrencia?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [obras, searchTerm]);

  const handleCreateObra = async (data: ObraFormData) => {
    await criarMutation.mutateAsync({
      condominioId: parseInt(data.condominioId),
      localOcorrencia: data.localOcorrencia,
      descricaoObra: data.descricaoObra,
      dataPedidoOrcamentos: data.dataPedidoOrcamentos ? new Date(data.dataPedidoOrcamentos) : undefined,
      empresas: data.empresas,
      valorOrcamento: data.valorOrcamento ? parseFloat(data.valorOrcamento) : undefined,
      numeroOrcamento: data.numeroOrcamento,
      estado: (data.estado as any) || 'proposta',
      dataOrcamentos: data.dataOrcamentos ? new Date(data.dataOrcamentos) : undefined,
      enviadoCondominosData: data.enviadoCondominosData ? new Date(data.enviadoCondominosData) : undefined,
      assembleiaSN: data.assembleiaSN || false,
      dataComunicacao: data.dataComunicacao ? new Date(data.dataComunicacao) : undefined,
      temEngenheiroCivil: data.temEngenheiroCivil || false,
      dataAprovacaoOrcamento: data.dataAprovacaoOrcamento ? new Date(data.dataAprovacaoOrcamento) : undefined,
      dataInicioObra: data.dataInicioObra ? new Date(data.dataInicioObra) : undefined,
      horario: data.horario,
      tipoComunicacao: data.tipoComunicacao,
      dataTermino: data.dataTermino ? new Date(data.dataTermino) : undefined,
      dataPagamento: data.dataPagamento ? new Date(data.dataPagamento) : undefined,
      observacoes: data.observacoes,
      obs: data.obs,
    });
  };

  const handleUpdateObra = async (data: ObraFormData) => {
    await atualizarMutation.mutateAsync({
      id: editingObra.id,
      localOcorrencia: data.localOcorrencia,
      descricaoObra: data.descricaoObra,
      dataPedidoOrcamentos: data.dataPedidoOrcamentos ? new Date(data.dataPedidoOrcamentos) : undefined,
      empresas: data.empresas,
      valorOrcamento: data.valorOrcamento ? parseFloat(data.valorOrcamento) : undefined,
      numeroOrcamento: data.numeroOrcamento,
      estado: (data.estado as any),
      dataOrcamentos: data.dataOrcamentos ? new Date(data.dataOrcamentos) : undefined,
      enviadoCondominosData: data.enviadoCondominosData ? new Date(data.enviadoCondominosData) : undefined,
      assembleiaSN: data.assembleiaSN,
      dataComunicacao: data.dataComunicacao ? new Date(data.dataComunicacao) : undefined,
      temEngenheiroCivil: data.temEngenheiroCivil,
      dataAprovacaoOrcamento: data.dataAprovacaoOrcamento ? new Date(data.dataAprovacaoOrcamento) : undefined,
      dataInicioObra: data.dataInicioObra ? new Date(data.dataInicioObra) : undefined,
      horario: data.horario,
      tipoComunicacao: data.tipoComunicacao,
      dataTermino: data.dataTermino ? new Date(data.dataTermino) : undefined,
      dataPagamento: data.dataPagamento ? new Date(data.dataPagamento) : undefined,
      observacoes: data.observacoes,
      obs: data.obs,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Obras</h1>
          <p className="text-muted-foreground mt-2">Gestão de obras e intervenções</p>
        </div>
        <Dialog open={showNewObra} onOpenChange={setShowNewObra}>
          <DialogTrigger asChild>
            <Button>
              <Wrench className="h-4 w-4 mr-2" />
              Nova Obra
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nova Obra</DialogTitle>
              <DialogDescription>Criar nova obra com campos operacionais</DialogDescription>
            </DialogHeader>
            <ObraForm
              condominios={condominios}
              onSubmit={handleCreateObra}
              isLoading={criarMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por descrição ou local..."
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
            <p className="text-muted-foreground">Carregando obras...</p>
          </CardContent>
        </Card>
      ) : filteredObras.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhuma obra encontrada</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredObras.map((obra: any) => (
            <Card key={obra.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{obra.descricaoObra}</CardTitle>
                    <CardDescription className="mt-1">
                      {obra.localOcorrencia && `📍 ${obra.localOcorrencia}`}
                    </CardDescription>
                  </div>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {obra.estado || 'proposta'}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {obra.valorOrcamento && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Orçamento:</strong> €{parseFloat(obra.valorOrcamento).toFixed(2)}
                  </p>
                )}
                {obra.dataInicioObra && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Início:</strong> {new Date(obra.dataInicioObra).toLocaleDateString('pt-PT')}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1">Ver</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                      <ObraDetalhe obra={obra} />
                    </DialogContent>
                  </Dialog>
                  <Dialog open={editingObra?.id === obra.id} onOpenChange={(open) => !open && setEditingObra(null)}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setEditingObra(obra)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Editar Obra</DialogTitle>
                      </DialogHeader>
                      {editingObra && (
                        <ObraForm
                          condominios={condominios}
                          onSubmit={handleUpdateObra}
                          initialData={editingObra}
                          isLoading={atualizarMutation.isPending}
                        />
                      )}
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deletarMutation.mutate(obra.id)}
                    disabled={deletarMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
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

function ObraForm({ condominios, onSubmit, initialData, isLoading }: any) {
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<ObraFormData>({
    resolver: zodResolver(obraSchema),
    defaultValues: initialData ? {
      condominioId: initialData.condominioId?.toString() || '',
      localOcorrencia: initialData.localOcorrencia || '',
      descricaoObra: initialData.descricaoObra || '',
      dataPedidoOrcamentos: initialData.dataPedidoOrcamentos ? new Date(initialData.dataPedidoOrcamentos).toISOString().split('T')[0] : '',
      empresas: initialData.empresas || '',
      valorOrcamento: initialData.valorOrcamento ? parseFloat(initialData.valorOrcamento).toString() : '',
      numeroOrcamento: initialData.numeroOrcamento || '',
      estado: initialData.estado || 'proposta',
      dataOrcamentos: initialData.dataOrcamentos ? new Date(initialData.dataOrcamentos).toISOString().split('T')[0] : '',
      enviadoCondominosData: initialData.enviadoCondominosData ? new Date(initialData.enviadoCondominosData).toISOString().split('T')[0] : '',
      assembleiaSN: initialData.assembleiaSN || false,
      dataComunicacao: initialData.dataComunicacao ? new Date(initialData.dataComunicacao).toISOString().split('T')[0] : '',
      temEngenheiroCivil: initialData.temEngenheiroCivil || false,
      dataAprovacaoOrcamento: initialData.dataAprovacaoOrcamento ? new Date(initialData.dataAprovacaoOrcamento).toISOString().split('T')[0] : '',
      dataInicioObra: initialData.dataInicioObra ? new Date(initialData.dataInicioObra).toISOString().split('T')[0] : '',
      horario: initialData.horario || '',
      tipoComunicacao: initialData.tipoComunicacao || '',
      dataTermino: initialData.dataTermino ? new Date(initialData.dataTermino).toISOString().split('T')[0] : '',
      dataPagamento: initialData.dataPagamento ? new Date(initialData.dataPagamento).toISOString().split('T')[0] : '',
      observacoes: initialData.observacoes || '',
      obs: initialData.obs || '',
    } : {
      condominioId: '',
      localOcorrencia: '',
      descricaoObra: '',
      dataPedidoOrcamentos: '',
      empresas: '',
      valorOrcamento: '',
      numeroOrcamento: '',
      estado: 'proposta',
      dataOrcamentos: '',
      enviadoCondominosData: '',
      assembleiaSN: false,
      dataComunicacao: '',
      temEngenheiroCivil: false,
      dataAprovacaoOrcamento: '',
      dataInicioObra: '',
      horario: '',
      tipoComunicacao: '',
      dataTermino: '',
      dataPagamento: '',
      observacoes: '',
      obs: '',
    },
  });

  const condominioId = watch('condominioId');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Dados Base */}
      <div>
        <h3 className="font-semibold mb-3">Dados Base</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Condomínio *</label>
            <Select value={condominioId} onValueChange={(v) => setValue('condominioId', v)}>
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
            {errors.condominioId && <p className="text-red-500 text-xs mt-1">{errors.condominioId.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Local da Ocorrência</label>
            <Input {...register('localOcorrencia')} placeholder="Ex: Telhado, Fachada" />
          </div>
        </div>
        <div className="mt-4">
          <label className="text-sm font-medium">Descrição da Obra *</label>
          <Textarea {...register('descricaoObra')} placeholder="Descrição detalhada da obra" rows={3} />
          {errors.descricaoObra && <p className="text-red-500 text-xs mt-1">{errors.descricaoObra.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="text-sm font-medium">Estado</label>
            <Select value={watch('estado')} onValueChange={(v) => setValue('estado', v as any)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="proposta">Proposta</SelectItem>
                <SelectItem value="aprovada">Aprovada</SelectItem>
                <SelectItem value="em_execucao">Em Execução</SelectItem>
                <SelectItem value="concluida">Concluída</SelectItem>
                <SelectItem value="cancelada">Cancelada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Orçamentos */}
      <div>
        <h3 className="font-semibold mb-3">Orçamentos</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Data Pedido Orçamentos</label>
            <Input type="date" {...register('dataPedidoOrcamentos')} />
          </div>
          <div>
            <label className="text-sm font-medium">Empresas</label>
            <Input {...register('empresas')} placeholder="Ex: Empresa A, Empresa B" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="text-sm font-medium">Valor Orçamento</label>
            <Input type="number" step="0.01" {...register('valorOrcamento')} placeholder="0.00" />
          </div>
          <div>
            <label className="text-sm font-medium">Número Orçamento</label>
            <Input {...register('numeroOrcamento')} placeholder="Ex: ORC-2024-001" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="text-sm font-medium">Data Orçamentos</label>
            <Input type="date" {...register('dataOrcamentos')} />
          </div>
          <div>
            <label className="text-sm font-medium">Data Aprovação Orçamento</label>
            <Input type="date" {...register('dataAprovacaoOrcamento')} />
          </div>
        </div>
      </div>

      {/* Comunicação */}
      <div>
        <h3 className="font-semibold mb-3">Comunicação</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Data Envio Condomínios</label>
            <Input type="date" {...register('enviadoCondominosData')} />
          </div>
          <div>
            <label className="text-sm font-medium">Data Comunicação</label>
            <Input type="date" {...register('dataComunicacao')} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="text-sm font-medium">Tipo Comunicação</label>
            <Input {...register('tipoComunicacao')} placeholder="Ex: Email, Carta" />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register('assembleiaSN')} />
              <span className="text-sm font-medium">Assembleia SN</span>
            </label>
          </div>
        </div>
      </div>

      {/* Execução */}
      <div>
        <h3 className="font-semibold mb-3">Execução</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Data Início Obra</label>
            <Input type="date" {...register('dataInicioObra')} />
          </div>
          <div>
            <label className="text-sm font-medium">Horário</label>
            <Input {...register('horario')} placeholder="Ex: 09:00-17:00" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="text-sm font-medium">Data Término</label>
            <Input type="date" {...register('dataTermino')} />
          </div>
          <div>
            <label className="text-sm font-medium">Data Pagamento</label>
            <Input type="date" {...register('dataPagamento')} />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('temEngenheiroCivil')} />
            <span className="text-sm font-medium">Tem Engenheiro Civil</span>
          </label>
        </div>
      </div>

      {/* Notas */}
      <div>
        <h3 className="font-semibold mb-3">Notas</h3>
        <div>
          <label className="text-sm font-medium">Observações</label>
          <Textarea {...register('observacoes')} placeholder="Observações gerais" rows={3} />
        </div>
        <div className="mt-4">
          <label className="text-sm font-medium">Obs</label>
          <Textarea {...register('obs')} placeholder="Observações adicionais" rows={3} />
        </div>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </form>
  );
}

function ObraDetalhe({ obra }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-2">Dados Base</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Descrição</p>
            <p className="font-medium">{obra.descricaoObra}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Local</p>
            <p className="font-medium">{obra.localOcorrencia || '-'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Estado</p>
            <p className="font-medium">{obra.estado}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Orçamentos</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Valor</p>
            <p className="font-medium">{obra.valorOrcamento ? `€${parseFloat(obra.valorOrcamento).toFixed(2)}` : '-'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Número</p>
            <p className="font-medium">{obra.numeroOrcamento || '-'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Empresas</p>
            <p className="font-medium">{obra.empresas || '-'}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Comunicação</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Tipo</p>
            <p className="font-medium">{obra.tipoComunicacao || '-'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Assembleia SN</p>
            <p className="font-medium">{obra.assembleiaSN ? 'Sim' : 'Não'}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Execução</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Início</p>
            <p className="font-medium">{obra.dataInicioObra ? new Date(obra.dataInicioObra).toLocaleDateString('pt-PT') : '-'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Término</p>
            <p className="font-medium">{obra.dataTermino ? new Date(obra.dataTermino).toLocaleDateString('pt-PT') : '-'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Horário</p>
            <p className="font-medium">{obra.horario || '-'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Engenheiro Civil</p>
            <p className="font-medium">{obra.temEngenheiroCivil ? 'Sim' : 'Não'}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Notas</h3>
        <div className="text-sm">
          {obra.observacoes && (
            <div>
              <p className="text-muted-foreground">Observações</p>
              <p className="font-medium">{obra.observacoes}</p>
            </div>
          )}
          {obra.obs && (
            <div className="mt-2">
              <p className="text-muted-foreground">Obs</p>
              <p className="font-medium">{obra.obs}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
