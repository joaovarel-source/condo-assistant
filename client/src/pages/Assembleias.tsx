import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Users, Search, Calendar, X } from "lucide-react";
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";

export default function Assembleias() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewAssembleia, setShowNewAssembleia] = useState(false);
  const [selectedAssembleia, setSelectedAssembleia] = useState<any>(null);
  const [editingAssembleia, setEditingAssembleia] = useState<any>(null);
  
  const { data: assembleias = [], isLoading } = trpc.assembleias.listar.useQuery();
  const { data: condominios = [] } = trpc.condominios.list.useQuery();
  
  const criarMutation = trpc.assembleias.criar.useMutation();
  const atualizarMutation = trpc.assembleias.atualizar.useMutation();

  const filteredAssembleias = useMemo(() => {
    return assembleias.filter((a: any) =>
      (a.tipoReuniao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       a.local?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [assembleias, searchTerm]);

  const calcularDias = (data: Date | null) => {
    if (!data) return null;
    const hoje = new Date();
    return Math.ceil((new Date(data).getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleCreateAssembleia = async (formData: any) => {
    try {
      await criarMutation.mutateAsync({
        condominioId: parseInt(formData.condominioId),
        tipoReuniao: formData.tipoReuniao,
        dataAssembleia: new Date(formData.dataAssembleia),
        hora: formData.hora,
        local: formData.local,
        ordemTrabalhos: formData.ordemTrabalhos,
        observacoes: formData.observacoes,
        dataEntregaAta: formData.dataEntregaAta ? new Date(formData.dataEntregaAta) : undefined,
        envioConvocatoria: formData.envioConvocatoria,
        envioCartas: formData.envioCartas,
        linksAcesso: formData.linksAcesso,
        atasEnviadasEmail: formData.atasEnviadasEmail === 'true',
        atasEnviadasCarta: formData.atasEnviadasCarta === 'true',
        notas: formData.notas,
        presidiu: formData.presidiu,
      });
      setShowNewAssembleia(false);
    } catch (error) {
      console.error("Erro ao criar assembleia:", error);
    }
  };

  const handleUpdateAssembleia = async (formData: any) => {
    try {
      await atualizarMutation.mutateAsync({
        id: editingAssembleia.id,
        tipoReuniao: formData.tipoReuniao,
        dataAssembleia: formData.dataAssembleia ? new Date(formData.dataAssembleia) : undefined,
        hora: formData.hora,
        local: formData.local,
        ordemTrabalhos: formData.ordemTrabalhos,
        observacoes: formData.observacoes,
        dataEntregaAta: formData.dataEntregaAta ? new Date(formData.dataEntregaAta) : undefined,
        envioConvocatoria: formData.envioConvocatoria,
        envioCartas: formData.envioCartas,
        linksAcesso: formData.linksAcesso,
        atasEnviadasEmail: formData.atasEnviadasEmail === 'true',
        atasEnviadasCarta: formData.atasEnviadasCarta === 'true',
        notas: formData.notas,
        presidiu: formData.presidiu,
      });
      setEditingAssembleia(null);
    } catch (error) {
      console.error("Erro ao atualizar assembleia:", error);
    }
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
            <AssembleiaForm condominios={condominios} onSubmit={handleCreateAssembleia} />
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

function AssembleiaForm({ condominios, onSubmit, initialData }: any) {
  const [formData, setFormData] = useState(initialData || {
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
    atasEnviadasEmail: 'false',
    atasEnviadasCarta: 'false',
    notas: '',
    presidiu: '',
  });

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Condomínio</label>
          <Select value={formData.condominioId} onValueChange={(v) => handleChange('condominioId', v)}>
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
        </div>
        <div>
          <label className="text-sm font-medium">Tipo de Reunião</label>
          <Input
            value={formData.tipoReuniao}
            onChange={(e) => handleChange('tipoReuniao', e.target.value)}
            placeholder="Ex: Ordinária, Extraordinária"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Data da Assembleia</label>
          <Input
            type="date"
            value={formData.dataAssembleia}
            onChange={(e) => handleChange('dataAssembleia', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">Hora</label>
          <Input
            type="time"
            value={formData.hora}
            onChange={(e) => handleChange('hora', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Local</label>
        <Input
          value={formData.local}
          onChange={(e) => handleChange('local', e.target.value)}
          placeholder="Local da reunião"
        />
      </div>

      <div>
        <label className="text-sm font-medium">Presidiu</label>
        <Input
          value={formData.presidiu}
          onChange={(e) => handleChange('presidiu', e.target.value)}
          placeholder="Nome de quem presidiu"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Data para Entrega da Ata</label>
          <Input
            type="date"
            value={formData.dataEntregaAta}
            onChange={(e) => handleChange('dataEntregaAta', e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Envio de Convocatória</label>
          <Input
            value={formData.envioConvocatoria}
            onChange={(e) => handleChange('envioConvocatoria', e.target.value)}
            placeholder="Ex: Email, Carta"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Envio de Cartas</label>
          <Input
            value={formData.envioCartas}
            onChange={(e) => handleChange('envioCartas', e.target.value)}
            placeholder="Ex: Sim, Não"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Links de Acesso</label>
          <Input
            value={formData.linksAcesso}
            onChange={(e) => handleChange('linksAcesso', e.target.value)}
            placeholder="Ex: URL de videoconferência"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Atas Enviadas por Email</label>
          <Select value={formData.atasEnviadasEmail} onValueChange={(v) => handleChange('atasEnviadasEmail', v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="false">Não</SelectItem>
              <SelectItem value="true">Sim</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium">Atas Enviadas por Carta</label>
          <Select value={formData.atasEnviadasCarta} onValueChange={(v) => handleChange('atasEnviadasCarta', v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="false">Não</SelectItem>
              <SelectItem value="true">Sim</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Ordem de Trabalhos</label>
        <Textarea
          value={formData.ordemTrabalhos}
          onChange={(e) => handleChange('ordemTrabalhos', e.target.value)}
          placeholder="Tópicos a discutir"
          rows={3}
        />
      </div>

      <div>
        <label className="text-sm font-medium">Observações</label>
        <Textarea
          value={formData.observacoes}
          onChange={(e) => handleChange('observacoes', e.target.value)}
          placeholder="Observações gerais"
          rows={2}
        />
      </div>

      <div>
        <label className="text-sm font-medium">Notas</label>
        <Textarea
          value={formData.notas}
          onChange={(e) => handleChange('notas', e.target.value)}
          placeholder="Notas adicionais"
          rows={2}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="flex-1">Guardar</Button>
      </div>
    </form>
  );
}

function AssembleiaDetalhe({ assembleia }: any) {
  const calcularDias = (data: any) => {
    if (!data) return null;
    const hoje = new Date();
    return Math.ceil((new Date(data).getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      {/* Dados Base */}
      <div>
        <h3 className="font-semibold mb-3">Dados Base</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Tipo de Reunião</p>
            <p className="font-medium">{assembleia.tipoReuniao || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Data</p>
            <p className="font-medium">{new Date(assembleia.dataAssembleia).toLocaleDateString('pt-PT')}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Hora</p>
            <p className="font-medium">{assembleia.hora || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Local</p>
            <p className="font-medium">{assembleia.local || "-"}</p>
          </div>
        </div>
      </div>

      {/* Prazos */}
      <div>
        <h3 className="font-semibold mb-3">Prazos</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Dias até Assembleia</p>
            <p className="font-medium">{assembleia.diasAteAssembleia !== null ? `${assembleia.diasAteAssembleia} dias` : "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Data Entrega Ata</p>
            <p className="font-medium">{assembleia.dataEntregaAta ? new Date(assembleia.dataEntregaAta).toLocaleDateString('pt-PT') : "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Dias até Entrega Ata</p>
            <p className="font-medium">{assembleia.diasAteEntregaAta !== null ? `${assembleia.diasAteEntregaAta} dias` : "-"}</p>
          </div>
        </div>
      </div>

      {/* Gestão Operacional */}
      <div>
        <h3 className="font-semibold mb-3">Gestão Operacional</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Presidiu</p>
            <p className="font-medium">{assembleia.presidiu || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Envio Convocatória</p>
            <p className="font-medium">{assembleia.envioConvocatoria || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Envio Cartas</p>
            <p className="font-medium">{assembleia.envioCartas || "-"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Links de Acesso</p>
            <p className="font-medium">{assembleia.linksAcesso || "-"}</p>
          </div>
        </div>
      </div>

      {/* Notas e Acompanhamento */}
      <div>
        <h3 className="font-semibold mb-3">Notas e Acompanhamento</h3>
        <div className="space-y-3 text-sm">
          {assembleia.observacoes && (
            <div>
              <p className="text-muted-foreground">Observações</p>
              <p className="font-medium">{assembleia.observacoes}</p>
            </div>
          )}
          <div>
            <p className="text-muted-foreground">Atas Enviadas por Email</p>
            <p className="font-medium">{assembleia.atasEnviadasEmail ? "Sim" : "Não"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Atas Enviadas por Carta</p>
            <p className="font-medium">{assembleia.atasEnviadasCarta ? "Sim" : "Não"}</p>
          </div>
          {assembleia.notas && (
            <div>
              <p className="text-muted-foreground">Notas</p>
              <p className="font-medium">{assembleia.notas}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
