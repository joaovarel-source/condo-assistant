import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Edit2 } from "lucide-react";

const CATEGORIAS = [
  "Caleiras/Algerozes",
  "Controlo de Pragas",
  "Parceiros",
  "Caixilharia PVC/Alumínio",
  "Solicitadora",
  "Advogada",
  "Intercomunicadores",
  "Jardineiro",
  "Carregadores VE Condomínio",
  "Carpintaria",
  "Certificado Energético",
  "Coluna de Água",
  "Coluna de Eletricidade",
  "Construção Civil",
  "Limpeza",
  "Chaminés",
  "Telhados",
  "Portões Garagem",
  "Seguros",
  "Termoacumuladores",
];

export default function Fornecedores() {
  const [selectedCondominio, setSelectedCondominio] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    categoria: "",
    nome: "",
    telefone: "",
    email: "",
    observacoes: "",
  });

  const condominios = trpc.condominios.list.useQuery();
  const fornecedores = trpc.fornecedores.list.useQuery(
    { condominioId: selectedCondominio! },
    { enabled: !!selectedCondominio }
  );
  const createMutation = trpc.fornecedores.create.useMutation();
  const updateMutation = trpc.fornecedores.update.useMutation();
  const deleteMutation = trpc.fornecedores.delete.useMutation();

  const handleCreate = async () => {
    if (!selectedCondominio || !formData.nome || !formData.categoria) return;
    await createMutation.mutateAsync({
      condominioId: selectedCondominio,
      ...formData,
    });
    fornecedores.refetch();
    setFormData({ categoria: "", nome: "", telefone: "", email: "", observacoes: "" });
    setIsOpen(false);
  };

  const handleUpdate = async () => {
    if (!editingId || !selectedCondominio || !formData.nome || !formData.categoria) return;
    await updateMutation.mutateAsync({
      id: editingId,
      condominioId: selectedCondominio,
      ...formData,
    });
    fornecedores.refetch();
    setFormData({ categoria: "", nome: "", telefone: "", email: "", observacoes: "" });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteMutation.mutateAsync({ id: deleteId });
    fornecedores.refetch();
    setDeleteId(null);
  };

  const sortedCondominios = (condominios.data || []).sort((a: any, b: any) =>
    (a.nome || "").localeCompare(b.nome || "")
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Fornecedores</h1>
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
                  {(c as any).nome || `Condomínio ID: ${c.id}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedCondominio && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEditingId(null); setFormData({ categoria: "", nome: "", telefone: "", email: "", observacoes: "" }); }}>
                Novo
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Editar" : "Novo"} Fornecedor</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Categoria *</label>
                  <Select value={formData.categoria} onValueChange={(v) => setFormData({ ...formData, categoria: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIAS.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Nome *</label>
                  <Input value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium">Telefone</label>
                  <Input value={formData.telefone} onChange={(e) => setFormData({ ...formData, telefone: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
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
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Categoria</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fornecedores.data?.map((f) => (
              <TableRow key={f.id}>
                <TableCell>{f.categoria}</TableCell>
                <TableCell>{f.nome}</TableCell>
                <TableCell>{f.telefone || "-"}</TableCell>
                <TableCell>{f.email || "-"}</TableCell>
                <TableCell className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(f.id);
                      setFormData({
                        categoria: f.categoria,
                        nome: f.nome,
                        telefone: f.telefone || "",
                        email: f.email || "",
                        observacoes: f.observacoes || "",
                      });
                      setIsOpen(true);
                    }}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteId(f.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Confirmar Eliminação</AlertDialogTitle>
          <AlertDialogDescription>Tem a certeza que deseja eliminar este fornecedor?</AlertDialogDescription>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
