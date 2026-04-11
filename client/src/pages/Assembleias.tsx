import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Users, Search, Calendar } from "lucide-react";
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
import type { CondominioOption } from "@/hooks/useCondominios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

const assembleiaSchema = z.object({
  condominioId: z.string().min(1, "Condomínio é obrigatório"),
  tipoReuniao: z.string().optional(),
  dataAssembleia: z.string().min(1, "Data é obrigatória"),
  hora: z.string().optional(),
  local: z.string().optional(),
  ordemTrabalhos: z.string().optional(),
  observacoes: z.string().optional(),
  dataEntregaAta: z.string().optional(),
  envioConvocatoria: z.string().optional(),
  envioCartas: z.string().optional(),
  linksAcesso: z.string().optional(),
  atasEnviadasEmail: z.boolean().optional(),
  atasEnviadasCarta: z.boolean().optional(),
  notas: z.string().optional(),
  presidiu: z.string().optional(),
});

type AssembleiaFormData = z.infer<typeof assembleiaSchema>;

export default function Assembleias() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewAssembleia, setShowNewAssembleia] = useState(false);
  const [selectedAssembleia, setSelectedAssembleia] = useState<any>(null);
  const [editingAssembleia, setEditingAssembleia] = useState<any>(null);
  
  const { data: assembleias = [], isLoading, refetch } = trpc.assembleias.listar.useQuery();
  const { condominios } = useCondominios();
  
  const criarMutation = trpc.assembleias.criar.useMutation({
    onSuccess: () => {
      toast.success("Assembleia criada com sucesso");
      setShowNewAssembleia(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao criar assembleia: ${error.message}`);
    },
  });

  const atualizarMutation = trpc.assembleias.atualizar.useMutation({
    onSuccess: () => {
      toast.success("Assembleia atualizada com sucesso");
      setEditingAssembleia(null);
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar assembleia: ${error.message}`);
    },
  });

  const filteredAssembleias = useMemo(() => {
    return assembleias.filter((a: any) =>
      (a.tipoReuniao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       a.local?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [assembleias, searchTerm]);

  const handleCreateAssembleia = async (data: AssembleiaFormData) => {
    await criarMutation.mutateAsync({
      condominioId: parseInt(data.condominioId),
      tipoReuniao: data.tipoReuniao,
      dataAssembleia: new Date(data.dataAssembleia),
      hora: data.hora,
      local: data.local,
      ordemTrabalhos: data.ordemTrabalhos,
      observacoes: data.observacoes,
      dataEntregaAta: data.dataEntregaAta ? new Date(data.dataEntregaAta) : undefined,
      envioConvocatoria: data.envioConvocatoria,
      envioCartas: data.envioCartas,
      linksAcesso: data.linksAcesso,
      atasEnviadasEmail: data.atasEnviadasEmail,
      atasEnviadasCarta: data.atasEnviadasCarta,
      notas: data.notas,
      presidiu: data.presidiu,
    });
  };

  const handleUpdateAssembleia = async (data: AssembleiaFormData) => {
    await atualizarMutation.mutateAsync({
      id: editingAssembleia.id,
      tipoReuniao: data.tipoReuniao,
      dataAssembleia: data.dataAssembleia ? new Date(data.dataAssembleia) : undefined,
      hora: data.hora,
      local: data.local,
      ordemTrabalhos: data.ordemTrabalhos,
      observacoes: data.observacoes,
      dataEntregaAta: data.dataEntregaAta ? new Date(data.dataEntregaAta) : undefined,
      envioConvocatoria: data.envioConvocatoria,
      envioCartas: data.envioCartas,
      linksAcesso: data.linksAcesso,
      atasEnviadasEmail: data.atasEnviadasEmail,
      atasEnviadasCarta: data.atasEnviadasCarta,
      notas: data.notas,
      presidiu: data.presidiu,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assembleias</h1>
          <p className="text-muted-foreground mt-2">
            Gestão de assembleias de condomínios
          </p>
        </div>
        <Dialog open={showNewAssembleia} onOpenChange={setShowNewAssembleia}>
          <DialogTrigger asChild>
            <Button>
              <Users className="h-4 w-4 mr-2" />
              Nova Assembleia
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nova Assembleia</DialogTitle>
              <DialogDescription>Criar nova assembleia com campos operacionais</DialogDescription>
            </DialogHeader>
            <AssembleiaForm 
              condominios={condominios} 
              onSubmit={handleCreateAssembleia}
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
              placeholder="Pesquisar por tipo ou local..."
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
            <p className="text-muted-foreground">Carregando assembleias...</p>
          </CardContent>
        </Card>
      ) : filteredAssembleias.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhuma assembleia encontrada</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredAssembleias.map((assembleia: any) => (
            <Card key={assembleia.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{assembleia.tipoReuniao || "Assembleia"}</CardTitle>
                    <CardDescription className="mt-1 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(assembleia.dataAssembleia).toLocaleDateString('pt-PT')}
                      {assembleia.diasAteAssembleia !== null && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {assembleia.diasAteAssembleia} dias
                        </span>
                      )}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {assembleia.local && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Local:</strong> {assembleia.local}
                  </p>
                )}
                {assembleia.hora && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Hora:</strong> {assembleia.hora}
                  </p>
                )}
                {assembleia.presidiu && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Presidiu:</strong> {assembleia.presidiu}
                  </p>
                )}
                {assembleia.observacoes && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Observações:</strong> {assembleia.observacoes}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => setSelectedAssembleia(assembleia)}
                      >
                        Ver Detalhe
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Detalhe da Assembleia</DialogTitle>
                      </DialogHeader>
                      {selectedAssembleia && <AssembleiaDetalhe assembleia={selectedAssembleia} />}
                    </DialogContent>
                  </Dialog>
                  <Dialog open={editingAssembleia?.id === assembleia.id} onOpenChange={(open) => !open && setEditingAssembleia(null)}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => setEditingAssembleia(assembleia)}
                      >
                        Editar
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Editar Assembleia</DialogTitle>
                      </DialogHeader>
                      {editingAssembleia && (
                        <AssembleiaForm 
                          condominios={condominios} 
                          onSubmit={handleUpdateAssembleia}
                          initialData={editingAssembleia}
                          isLoading={atualizarMutation.isPending}
                        />
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function AssembleiaForm({ condominios, onSubmit, initialData, isLoading }: { condominios: CondominioOption[]; onSubmit: (data: AssembleiaFormData) => void; initialData?: any; isLoading?: boolean }) {
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<AssembleiaFormData>({
    resolver: zodResolver(assembleiaSchema),
    defaultValues: initialData ? {
      condominioId: initialData.condominioId?.toString() || '',
      tipoReuniao: initialData.tipoReuniao || '',
      dataAssembleia: initialData.dataAssembleia ? new Date(initialData.dataAssembleia).toISOString().split('T')[0] : '',
      hora: initialData.hora || '',
      local: initialData.local || '',
      ordemTrabalhos: initialData.ordemTrabalhos || '',
      observacoes: initialData.observacoes || '',
      dataEntregaAta: initialData.dataEntregaAta ? new Date(initialData.dataEntregaAta).toISOString().split('T')[0] : '',
      envioConvocatoria: initialData.envioConvocatoria || '',
      envioCartas: initialData.envioCartas || '',
      linksAcesso: initialData.linksAcesso || '',
      atasEnviadasEmail: initialData.atasEnviadasEmail || false,
      atasEnviadasCarta: initialData.atasEnviadasCarta || false,
      notas: initialData.notas || '',
      presidiu: initialData.presidiu || '',
    } : {
      condominioId: '',
      tipoReuniao: '',
      dataAssembleia: '',
      hora: '',
      local: '',
      ordemTrabalhos: '',
      observacoes: '',
      dataEntregaAta: '',
      envioConvocatoria: '',
      envioCartas: '',
      linksAcesso: '',
      atasEnviadasEmail: false,
      atasEnviadasCarta: false,
      notas: '',
      presidiu: '',
    },
  });

  const condominioId = watch('condominioId');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Condomínio *</label>
          <Select value={condominioId} onValueChange={(v) => setValue('condominioId', v)}>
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
          <label className="text-sm font-medium">Tipo de Reunião</label>
          <Input
            {...register('tipoReuniao')}
            placeholder="Ex: Ordinária, Extraordinária"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Data da Assembleia *</label>
          <Input
            type="date"
            {...register('dataAssembleia')}
            required
          />
          {errors.dataAssembleia && <p className="text-red-500 text-xs mt-1">{errors.dataAssembleia.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Hora</label>
          <Input
            type="time"
            {...register('hora')}
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Local</label>
        <Input
          {...register('local')}
          placeholder="Local da reunião"
        />
      </div>

      <div>
        <label className="text-sm font-medium">Presidiu</label>
        <Input
          {...register('presidiu')}
          placeholder="Nome de quem presidiu"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Data para Entrega da Ata</label>
          <Input
            type="date"
            {...register('dataEntregaAta')}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Envio de Convocatória</label>
          <Input
            {...register('envioConvocatoria')}
            placeholder="Ex: Email, Carta"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Envio de Cartas</label>
          <Input
            {...register('envioCartas')}
            placeholder="Ex: Email, Carta"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Links de Acesso</label>
          <Input
            {...register('linksAcesso')}
            placeholder="URLs de acesso"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Ordem de Trabalhos</label>
        <Textarea
          {...register('ordemTrabalhos')}
          placeholder="Ordem de trabalhos da assembleia"
          rows={3}
        />
      </div>

      <div>
        <label className="text-sm font-medium">Observações</label>
        <Textarea
          {...register('observacoes')}
          placeholder="Observações gerais"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            {...register('atasEnviadasEmail')}
            id="atasEmail"
          />
          <label htmlFor="atasEmail" className="text-sm font-medium">Atas enviadas por Email</label>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            {...register('atasEnviadasCarta')}
            id="atasCarta"
          />
          <label htmlFor="atasCarta" className="text-sm font-medium">Atas enviadas por Carta</label>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Notas</label>
        <Textarea
          {...register('notas')}
          placeholder="Notas adicionais"
          rows={3}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </form>
  );
}

function AssembleiaDetalhe({ assembleia }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-2">Dados Gerais</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Tipo de Reunião</p>
            <p>{assembleia.tipoReuniao || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Data</p>
            <p>{new Date(assembleia.dataAssembleia).toLocaleDateString('pt-PT')}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Hora</p>
            <p>{assembleia.hora || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Local</p>
            <p>{assembleia.local || "-"}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Prazos</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Dias até Assembleia</p>
            <p>{assembleia.diasAteAssembleia !== null ? `${assembleia.diasAteAssembleia} dias` : "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Data Entrega Ata</p>
            <p>{assembleia.dataEntregaAta ? new Date(assembleia.dataEntregaAta).toLocaleDateString('pt-PT') : "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Dias até Entrega Ata</p>
            <p>{assembleia.diasAteEntregaAta !== null ? `${assembleia.diasAteEntregaAta} dias` : "-"}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Gestão Operacional</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Presidiu</p>
            <p>{assembleia.presidiu || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Envio Convocatória</p>
            <p>{assembleia.envioConvocatoria || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Envio Cartas</p>
            <p>{assembleia.envioCartas || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Links de Acesso</p>
            <p>{assembleia.linksAcesso || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Atas Email</p>
            <p>{assembleia.atasEnviadasEmail ? "Sim" : "Não"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Atas Carta</p>
            <p>{assembleia.atasEnviadasCarta ? "Sim" : "Não"}</p>
          </div>
        </div>
      </div>

      {assembleia.observacoes && (
        <div>
          <h3 className="font-semibold mb-2">Observações</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{assembleia.observacoes}</p>
        </div>
      )}

      {assembleia.notas && (
        <div>
          <h3 className="font-semibold mb-2">Notas</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{assembleia.notas}</p>
        </div>
      )}
    </div>
  );
}
