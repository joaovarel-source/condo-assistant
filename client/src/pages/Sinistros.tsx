import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, Search, X } from "lucide-react";
import { useState } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const sinistroSchema = z.object({
  condominioId: z.number().min(1, "Condomínio obrigatório"),
  localizacao: z.string().optional(),
  numeroProcessoSeguradora: z.string().optional(),
  dataParticipacao: z.string().optional(),
  numeroProcessoPerito: z.string().optional(),
  agendamentoPeritagem: z.string().optional(),
  elementos: z.string().optional(),
  diaPedido: z.string().optional(),
  diaEnvio: z.string().optional(),
  elementosEnviados: z.string().optional(),
  email: z.string().optional(),
  hora: z.string().optional(),
  observacoes: z.string().optional(),
});

type SinistroFormData = z.infer<typeof sinistroSchema>;

export default function Sinistros() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedSinistro, setSelectedSinistro] = useState<any>(null);

  const { data: sinistros, isLoading, refetch } = trpc.sinistros.listar.useQuery();
  const { condominios } = useCondominios();
  const createMutation = trpc.sinistros.criar.useMutation();
  const getDetailQuery = trpc.sinistros.obterPorId.useQuery(selectedSinistro?.id || 0, {
    enabled: !!selectedSinistro?.id,
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SinistroFormData>({
    resolver: zodResolver(sinistroSchema),
  });

  const condominioId = watch("condominioId");

  const filteredSinistros = sinistros?.filter((s: any) =>
    (s.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.localizacao?.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  const handleCreateOpen = () => {
    reset();
    setEditingId(null);
    setIsCreateOpen(true);
  };

  const handleEditClick = (sinistro: any) => {
    setEditingId(sinistro.id);
    setValue("condominioId", sinistro.condominioId);
    setValue("localizacao", sinistro.localizacao || "");
    setValue("numeroProcessoSeguradora", sinistro.numeroProcessoSeguradora || "");
    setValue("dataParticipacao", sinistro.dataParticipacao ? new Date(sinistro.dataParticipacao).toISOString().split('T')[0] : "");
    setValue("numeroProcessoPerito", sinistro.numeroProcessoPerito || "");
    setValue("agendamentoPeritagem", sinistro.agendamentoPeritagem ? new Date(sinistro.agendamentoPeritagem).toISOString().split('T')[0] : "");
    setValue("elementos", sinistro.elementos || "");
    setValue("diaPedido", sinistro.diaPedido ? new Date(sinistro.diaPedido).toISOString().split('T')[0] : "");
    setValue("diaEnvio", sinistro.diaEnvio ? new Date(sinistro.diaEnvio).toISOString().split('T')[0] : "");
    setValue("elementosEnviados", sinistro.elementosEnviados || "");
    setValue("email", sinistro.email || "");
    setValue("hora", sinistro.hora || "");
    setValue("observacoes", sinistro.observacoes || "");
    setIsCreateOpen(true);
  };

  const handleDetailClick = (sinistro: any) => {
    setSelectedSinistro(sinistro);
    setIsDetailOpen(true);
  };

  const onSubmit = async (data: SinistroFormData) => {
    try {
      const payload = {
        ...data,
        dataParticipacao: data.dataParticipacao ? new Date(data.dataParticipacao) : undefined,
        agendamentoPeritagem: data.agendamentoPeritagem ? new Date(data.agendamentoPeritagem) : undefined,
        diaPedido: data.diaPedido ? new Date(data.diaPedido) : undefined,
        diaEnvio: data.diaEnvio ? new Date(data.diaEnvio) : undefined,
      };

      await createMutation.mutateAsync(payload);
      console.log("Sinistro criado com sucesso");
      setIsCreateOpen(false);
      reset();
      refetch();
    } catch (error: any) {
      console.error("Erro:", error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sinistros</h1>
          <p className="text-muted-foreground mt-2">Gestão de sinistros e seguros</p>
        </div>
        <Button onClick={handleCreateOpen}>
          <AlertTriangle className="h-4 w-4 mr-2" />
          Novo Sinistro
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por localização ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Carregando sinistros...</p>
          </CardContent>
        </Card>
      ) : filteredSinistros.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhum sinistro encontrado</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredSinistros.map((sinistro: any) => (
            <Card key={sinistro.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">
                      {condominios?.find((c: any) => c.id === sinistro.condominioId)?.nome}
                    </CardTitle>
                    {sinistro.localizacao && (
                      <CardDescription className="mt-1">{sinistro.localizacao}</CardDescription>
                    )}
                  </div>
                  <span className="inline-block px-2 py-1 text-xs rounded bg-blue-100 text-blue-800">
                    {sinistro.estado || "aberto"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {sinistro.numeroProcessoSeguradora && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Processo Seguradora:</strong> {sinistro.numeroProcessoSeguradora}
                  </p>
                )}
                {sinistro.dataParticipacao && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Data Participação:</strong> {new Date(sinistro.dataParticipacao).toLocaleDateString('pt-PT')}
                  </p>
                )}
                {sinistro.numeroProcessoPerito && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Processo Perito:</strong> {sinistro.numeroProcessoPerito}
                  </p>
                )}
                {sinistro.agendamentoPeritagem && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Agendamento Peritagem:</strong> {new Date(sinistro.agendamentoPeritagem).toLocaleDateString('pt-PT')}
                  </p>
                )}
                {sinistro.diaEnvio && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Dia Envio:</strong> {new Date(sinistro.diaEnvio).toLocaleDateString('pt-PT')}
                  </p>
                )}
                {sinistro.email && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Email:</strong> {sinistro.email}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleDetailClick(sinistro)}>
                    Ver Detalhe
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEditClick(sinistro)}>
                    Editar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Sinistro" : "Novo Sinistro"}</DialogTitle>
            <DialogDescription>Preencha os dados do sinistro</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Secção 1: Dados Base */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm">Dados Base</h3>

              <div>
                <label className="text-sm font-medium">Condomínio *</label>
                <Select value={condominioId?.toString() || ""} onValueChange={(value) => setValue("condominioId", parseInt(value))}>
                  <SelectTrigger>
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
                {errors.condominioId && <p className="text-red-500 text-xs mt-1">{errors.condominioId.message}</p>}
              </div>

              <div>
                <label className="text-sm font-medium">Localização</label>
                <Input {...register("localizacao")} placeholder="Ex: Apartamento 101" />
              </div>

              <div>
                <label className="text-sm font-medium">Número Processo Seguradora</label>
                <Input {...register("numeroProcessoSeguradora")} placeholder="Ex: SG-2024-001" />
              </div>

              <div>
                <label className="text-sm font-medium">Data Participação</label>
                <Input {...register("dataParticipacao")} type="date" />
              </div>

              <div>
                <label className="text-sm font-medium">Número Processo Perito</label>
                <Input {...register("numeroProcessoPerito")} placeholder="Ex: PE-2024-001" />
              </div>

              <div>
                <label className="text-sm font-medium">Agendamento Peritagem</label>
                <Input {...register("agendamentoPeritagem")} type="date" />
              </div>
            </div>

            {/* Secção 2: Envio / Elementos */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm">Envio / Elementos</h3>

              <div>
                <label className="text-sm font-medium">Elementos</label>
                <Textarea {...register("elementos")} placeholder="Descreva os elementos do sinistro" />
              </div>

              <div>
                <label className="text-sm font-medium">Dia Pedido</label>
                <Input {...register("diaPedido")} type="date" />
              </div>

              <div>
                <label className="text-sm font-medium">Dia Envio</label>
                <Input {...register("diaEnvio")} type="date" />
              </div>

              <div>
                <label className="text-sm font-medium">Elementos Enviados</label>
                <Textarea {...register("elementosEnviados")} placeholder="Descreva os elementos enviados" />
              </div>

              <div>
                <label className="text-sm font-medium">Email</label>
                <Input {...register("email")} type="email" placeholder="email@example.com" />
              </div>

              <div>
                <label className="text-sm font-medium">Hora</label>
                <Input {...register("hora")} type="time" />
              </div>
            </div>

            {/* Secção 3: Observações */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm">Observações</h3>

              <div>
                <label className="text-sm font-medium">Observações</label>
                <Textarea {...register("observacoes")} placeholder="Observações adicionais" />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                Criar Sinistro
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhe do Sinistro</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-4 top-4"
              onClick={() => setIsDetailOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>

          {getDetailQuery.data && (
            <div className="space-y-6">
              {/* Secção 1: Dados Base */}
              <div className="space-y-3">
                <h3 className="font-semibold">Dados Base</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Condomínio</p>
                    <p className="font-medium">{condominios?.find((c: any) => c.id === getDetailQuery.data.condominioId)?.nome}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Localização</p>
                    <p className="font-medium">{getDetailQuery.data.localizacao || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Processo Seguradora</p>
                    <p className="font-medium">{getDetailQuery.data.numeroProcessoSeguradora || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Data Participação</p>
                    <p className="font-medium">
                      {getDetailQuery.data.dataParticipacao
                        ? new Date(getDetailQuery.data.dataParticipacao).toLocaleDateString('pt-PT')
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Processo Perito</p>
                    <p className="font-medium">{getDetailQuery.data.numeroProcessoPerito || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Agendamento Peritagem</p>
                    <p className="font-medium">
                      {getDetailQuery.data.agendamentoPeritagem
                        ? new Date(getDetailQuery.data.agendamentoPeritagem).toLocaleDateString('pt-PT')
                        : "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Secção 2: Envio / Elementos */}
              <div className="space-y-3">
                <h3 className="font-semibold">Envio / Elementos</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Dia Pedido</p>
                    <p className="font-medium">
                      {getDetailQuery.data.diaPedido
                        ? new Date(getDetailQuery.data.diaPedido).toLocaleDateString('pt-PT')
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Dia Envio</p>
                    <p className="font-medium">
                      {getDetailQuery.data.diaEnvio
                        ? new Date(getDetailQuery.data.diaEnvio).toLocaleDateString('pt-PT')
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Email</p>
                    <p className="font-medium">{getDetailQuery.data.email || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Hora</p>
                    <p className="font-medium">{getDetailQuery.data.hora || "-"}</p>
                  </div>
                </div>
                {getDetailQuery.data.elementos && (
                  <div>
                    <p className="text-muted-foreground text-sm">Elementos</p>
                    <p className="text-sm">{getDetailQuery.data.elementos}</p>
                  </div>
                )}
                {getDetailQuery.data.elementosEnviados && (
                  <div>
                    <p className="text-muted-foreground text-sm">Elementos Enviados</p>
                    <p className="text-sm">{getDetailQuery.data.elementosEnviados}</p>
                  </div>
                )}
              </div>

              {/* Secção 3: Observações */}
              <div className="space-y-3">
                <h3 className="font-semibold">Observações</h3>
                {getDetailQuery.data.observacoes && (
                  <div>
                    <p className="text-muted-foreground text-sm">Observações</p>
                    <p className="text-sm">{getDetailQuery.data.observacoes}</p>
                  </div>
                )}
              </div>

              <AnexosPdf modulo="sinistros" registoId={getDetailQuery.data.id} condominioId={getDetailQuery.data.condominioId} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
