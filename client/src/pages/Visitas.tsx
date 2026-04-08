import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, ChevronRight, Trash2, Edit2, Plus } from "lucide-react";

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export default function Visitas() {
  const today = new Date();
  const [currentMes, setCurrentMes] = useState(today.getMonth() + 1);
  const [currentAno, setCurrentAno] = useState(today.getFullYear());
  const [selectedCondominio, setSelectedCondominio] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    visitante: "",
    motivo: "",
    dataVisita: "",
    horaEntrada: "",
    horaSaida: "",
    responsavel: "",
    observacoes: "",
  });

  const condominios = trpc.condominios.list.useQuery();
  const visitas = trpc.visitas.list.useQuery(
    { condominioId: selectedCondominio!, mes: currentMes, ano: currentAno },
    { enabled: !!selectedCondominio }
  );
  const createMutation = trpc.visitas.create.useMutation();
  const updateMutation = trpc.visitas.update.useMutation();
  const deleteMutation = trpc.visitas.delete.useMutation();

  const handleCreate = async () => {
    if (!selectedCondominio || !formData.visitante || !formData.dataVisita) return;
    await createMutation.mutateAsync({
      condominioId: selectedCondominio,
      visitante: formData.visitante,
      motivo: formData.motivo || undefined,
      dataVisita: new Date(formData.dataVisita),
      horaEntrada: formData.horaEntrada || undefined,
      horaSaida: formData.horaSaida || undefined,
      responsavel: formData.responsavel || undefined,
      observacoes: formData.observacoes || undefined,
    });
    visitas.refetch();
    setFormData({ visitante: "", motivo: "", dataVisita: "", horaEntrada: "", horaSaida: "", responsavel: "", observacoes: "" });
    setIsOpen(false);
  };

  const handleUpdate = async () => {
    if (!editingId || !formData.visitante || !formData.dataVisita) return;
    await updateMutation.mutateAsync({
      id: editingId,
      visitante: formData.visitante,
      motivo: formData.motivo || undefined,
      dataVisita: new Date(formData.dataVisita),
      horaEntrada: formData.horaEntrada || undefined,
      horaSaida: formData.horaSaida || undefined,
      responsavel: formData.responsavel || undefined,
      observacoes: formData.observacoes || undefined,
    });
    visitas.refetch();
    setFormData({ visitante: "", motivo: "", dataVisita: "", horaEntrada: "", horaSaida: "", responsavel: "", observacoes: "" });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteMutation.mutateAsync({ id: deleteId });
    visitas.refetch();
    setDeleteId(null);
  };

  const sortedCondominios = (condominios.data || []).sort((a, b) =>
    (a.codigo || "").localeCompare(b.codigo || "", undefined, { numeric: true })
  );

  const previousMonth = () => {
    if (currentMes === 1) {
      setCurrentMes(12);
      setCurrentAno(currentAno - 1);
    } else {
      setCurrentMes(currentMes - 1);
    }
  };

  const nextMonth = () => {
    if (currentMes === 12) {
      setCurrentMes(1);
      setCurrentAno(currentAno + 1);
    } else {
      setCurrentMes(currentMes + 1);
    }
  };

  const currentCondominio = sortedCondominios.find(c => c.id === selectedCondominio);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Visitas</h1>
      </div>

      <div className="flex gap-4 items-end">
        <div className="flex-1">
          <label className="text-sm font-medium">Condomínio</label>
          <Select value={selectedCondominio?.toString() || ""} onValueChange={(v) => setSelectedCondominio(parseInt(v))}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione um condomínio" />
            </SelectTrigger>
            <SelectContent>
              {sortedCondominios.map((c) => (
                <SelectItem key={c.id} value={c.id.toString()}>
                  {c.codigo} - {c.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedCondominio && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEditingId(null); setFormData({ visitante: "", motivo: "", dataVisita: "", horaEntrada: "", horaSaida: "", responsavel: "", observacoes: "" }); }}>
                <Plus className="w-4 h-4 mr-2" /> Nova Visita
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Editar" : "Nova"} Visita</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Visitante *</label>
                  <Input value={formData.visitante} onChange={(e) => setFormData({ ...formData, visitante: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium">Motivo</label>
                  <Input value={formData.motivo} onChange={(e) => setFormData({ ...formData, motivo: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium">Data da Visita *</label>
                  <Input type="date" value={formData.dataVisita} onChange={(e) => setFormData({ ...formData, dataVisita: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Hora Entrada</label>
                    <Input type="time" value={formData.horaEntrada} onChange={(e) => setFormData({ ...formData, horaEntrada: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Hora Saída</label>
                    <Input type="time" value={formData.horaSaida} onChange={(e) => setFormData({ ...formData, horaSaida: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Responsável</label>
                  <Input value={formData.responsavel} onChange={(e) => setFormData({ ...formData, responsavel: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium">Observações</label>
                  <Textarea value={formData.observacoes} onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })} />
                </div>
                <Button onClick={editingId ? handleUpdate : handleCreate} className="w-full">
                  {editingId ? "Atualizar" : "Criar"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {selectedCondominio && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Button variant="outline" size="sm" onClick={previousMonth}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h2 className="text-lg font-semibold">{MONTHS[currentMes - 1]} {currentAno}</h2>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Visitante</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Entrada</TableHead>
                <TableHead>Saída</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visitas.data?.map((v) => (
                <TableRow key={v.id}>
                  <TableCell>{v.visitante}</TableCell>
                  <TableCell>{v.motivo || "-"}</TableCell>
                  <TableCell>{new Date(v.dataVisita).toLocaleDateString()}</TableCell>
                  <TableCell>{v.horaEntrada || "-"}</TableCell>
                  <TableCell>{v.horaSaida || "-"}</TableCell>
                  <TableCell>{v.responsavel || "-"}</TableCell>
                  <TableCell className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(v.id);
                        setFormData({
                          visitante: v.visitante,
                          motivo: v.motivo || "",
                          dataVisita: new Date(v.dataVisita).toISOString().split("T")[0],
                          horaEntrada: v.horaEntrada || "",
                          horaSaida: v.horaSaida || "",
                          responsavel: v.responsavel || "",
                          observacoes: v.observacoes || "",
                        });
                        setIsOpen(true);
                      }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => setDeleteId(v.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Confirmar Eliminação</AlertDialogTitle>
          <AlertDialogDescription>Tem a certeza que deseja eliminar esta visita?</AlertDialogDescription>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
