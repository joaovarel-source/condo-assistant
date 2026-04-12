import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileCheck, Search, Calendar, Plus, Edit2 } from "lucide-react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { trpc } from "@/lib/trpc";
import { useCondominios, formatCondominio } from "@/hooks/useCondominios";
import { toast } from "sonner";

export default function Atas() {
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedAta, setSelectedAta] = useState<any>(null);
  const [showDetail, setShowDetail] = useState(false);

  // Form state
  const [form, setForm] = useState({
    condominioId: "",
    dataAssembleia: "",
    tipo: "" as "" | "ordinaria" | "extraordinaria",
    observacoes: "",
  });

  const { condominios } = useCondominios();
  const { data: atas, refetch } = trpc.atas.listar.useQuery();

  const criarMutation = trpc.atas.criar.useMutation({
    onSuccess: () => {
      toast.success("Ata criada com sucesso");
      refetch();
      setOpen(false);
      resetForm();
    },
    onError: (e) => toast.error(e.message),
  });

  const atualizarMutation = trpc.atas.atualizar.useMutation({
    onSuccess: () => {
      toast.success("Ata atualizada com sucesso");
      refetch();
      setOpen(false);
      resetForm();
      setEditingId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const resetForm = () => setForm({ condominioId: "", dataAssembleia: "", tipo: "", observacoes: "" });

  const handleEdit = (ata: any) => {
    setEditingId(ata.id);
    setForm({
      condominioId: String(ata.condominioId),
      dataAssembleia: ata.dataAssembleia || "",
      tipo: ata.tipo || "",
      observacoes: ata.observacoes || "",
    });
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.condominioId) { toast.error("Condomínio obrigatório"); return; }
    if (!form.dataAssembleia) { toast.error("Data da assembleia obrigatória"); return; }
    if (!form.tipo) { toast.error("Tipo obrigatório"); return; }

    const payload = {
      condominioId: Number(form.condominioId),
      dataAssembleia: form.dataAssembleia,
      tipo: form.tipo as "ordinaria" | "extraordinaria",
      observacoes: form.observacoes || undefined,
    };

    if (editingId) {
      atualizarMutation.mutate({ id: editingId, ...payload });
    } else {
      criarMutation.mutate(payload);
    }
  };

  const filteredAtas = searchTerm
    ? (atas || []).filter((a: any) =>
        (a.observacoes || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(a.condominioId).includes(searchTerm) ||
        (a.tipo || "").toLowerCase().includes(searchTerm.toLowerCase())
      )
    : (atas || []);

  const tipoBadge = (tipo: string | null) => {
    if (!tipo) return null;
    return tipo === "ordinaria"
      ? <Badge variant="outline" className="text-blue-600 border-blue-300">Ordinária</Badge>
      : <Badge variant="outline" className="text-purple-600 border-purple-300">Extraordinária</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Atas</h1>
          <p className="text-muted-foreground mt-2">Repositório de atas de assembleias por condomínio</p>
        </div>
        <Button onClick={() => { setEditingId(null); resetForm(); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Ata
        </Button>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por condomínio, tipo ou observações..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Listagem */}
      {filteredAtas.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            Nenhuma ata encontrada
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredAtas.map((ata: any) => (
            <Card key={ata.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      {formatCondominio(ata.condominioId, condominios)}
                      {tipoBadge(ata.tipo)}
                    </CardTitle>
                    <CardDescription className="mt-1 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {ata.dataAssembleia
                        ? new Date(ata.dataAssembleia).toLocaleDateString("pt-PT")
                        : ata.dataAta
                          ? new Date(ata.dataAta).toLocaleDateString("pt-PT")
                          : "Data não definida"}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => { setSelectedAta(ata); setShowDetail(true); }}>
                      <FileCheck className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleEdit(ata)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              {ata.observacoes && (
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2">{ata.observacoes}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Modal Criar/Editar */}
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { resetForm(); setEditingId(null); } }}>
        <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Ata" : "Nova Ata"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="flex-1 overflow-y-auto space-y-4 px-1">
              <div>
                <label className="text-sm font-medium">Condomínio *</label>
                <select
                  value={form.condominioId}
                  onChange={(e) => setForm({ ...form, condominioId: e.target.value })}
                  className="w-full border rounded px-3 py-2 mt-1"
                >
                  <option value="">Selecione um condomínio</option>
                  {condominios.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Data da Assembleia *</label>
                <input
                  type="date"
                  value={form.dataAssembleia}
                  onChange={(e) => setForm({ ...form, dataAssembleia: e.target.value })}
                  className="w-full border rounded px-3 py-2 mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Tipo *</label>
                <select
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value as "" | "ordinaria" | "extraordinaria" })}
                  className="w-full border rounded px-3 py-2 mt-1"
                >
                  <option value="">Selecione o tipo</option>
                  <option value="ordinaria">Ordinária</option>
                  <option value="extraordinaria">Extraordinária</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Observações</label>
                <Textarea
                  value={form.observacoes}
                  onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                  placeholder="Observações adicionais"
                  rows={3}
                  className="mt-1"
                />
              </div>

              {editingId && (
                <AnexosPdf
                  modulo="atas"
                  registoId={editingId}
                  condominioId={form.condominioId ? Number(form.condominioId) : undefined}
                />
              )}
            </div>

            <div className="flex gap-2 pt-3 flex-shrink-0">
              <Button type="submit" disabled={criarMutation.isPending || atualizarMutation.isPending}>
                {editingId ? "Atualizar" : "Guardar"}
              </Button>
              <Button type="button" variant="outline" onClick={() => { setOpen(false); resetForm(); setEditingId(null); }}>
                Cancelar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Detalhe */}
      {showDetail && selectedAta && (
        <Dialog open={showDetail} onOpenChange={setShowDetail}>
          <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>Detalhe da Ata</DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto space-y-6 px-1">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Condomínio</p>
                  <p className="font-medium">{formatCondominio(selectedAta.condominioId, condominios)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Tipo</p>
                  <div className="mt-1">{tipoBadge(selectedAta.tipo) || <span className="text-muted-foreground">-</span>}</div>
                </div>
                <div>
                  <p className="text-muted-foreground">Data da Assembleia</p>
                  <p className="font-medium">
                    {selectedAta.dataAssembleia
                      ? new Date(selectedAta.dataAssembleia).toLocaleDateString("pt-PT")
                      : selectedAta.dataAta
                        ? new Date(selectedAta.dataAta).toLocaleDateString("pt-PT")
                        : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Estado</p>
                  <p className="font-medium">{selectedAta.estadoAta || "-"}</p>
                </div>
              </div>
              {selectedAta.observacoes && (
                <div>
                  <p className="text-muted-foreground text-sm">Observações</p>
                  <p className="text-sm whitespace-pre-wrap mt-1">{selectedAta.observacoes}</p>
                </div>
              )}
              <AnexosPdf
                modulo="atas"
                registoId={selectedAta.id}
                condominioId={selectedAta.condominioId}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
