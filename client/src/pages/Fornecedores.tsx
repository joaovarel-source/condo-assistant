import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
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
  const [selectedCategoria, setSelectedCategoria] = useState<string>("");
  const [selectedCondominioFilter, setSelectedCondominioFilter] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    categoria: "",
    nome: "",
    telefone: "",
    email: "",
    observacoes: "",
    condominioId: "",
  });

  const { condominios } = useCondominios();
  
  // Query all fornecedores with optional filters
  const fornecedoresQuery = trpc.fornecedores.listAll.useQuery({
    categoria: selectedCategoria || undefined,
    condominioId: selectedCondominioFilter || undefined,
  });

  const createMutation = trpc.fornecedores.create.useMutation();
  const updateMutation = trpc.fornecedores.update.useMutation();
  const deleteMutation = trpc.fornecedores.delete.useMutation();

  const handleCreate = async () => {
    if (!formData.nome || !formData.categoria || !formData.condominioId) return;
    await createMutation.mutateAsync({
      condominioId: parseInt(formData.condominioId),
      categoria: formData.categoria as any,
      nome: formData.nome,
      telefone: formData.telefone || undefined,
      email: formData.email || undefined,
      observacoes: formData.observacoes || undefined,
    });
    fornecedoresQuery.refetch();
    setFormData({ categoria: "", nome: "", telefone: "", email: "", observacoes: "", condominioId: "" });
    setIsOpen(false);
  };

  const handleUpdate = async () => {
    if (!editingId || !formData.nome || !formData.categoria || !formData.condominioId) return;
    await updateMutation.mutateAsync({
      id: editingId,
      condominioId: parseInt(formData.condominioId),
      categoria: formData.categoria as any,
      nome: formData.nome,
      telefone: formData.telefone || undefined,
      email: formData.email || undefined,
      observacoes: formData.observacoes || undefined,
    });
    fornecedoresQuery.refetch();
    setFormData({ categoria: "", nome: "", telefone: "", email: "", observacoes: "", condominioId: "" });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteMutation.mutateAsync({ id: deleteId });
    fornecedoresQuery.refetch();
    setDeleteId(null);
  };

  // Filter by search term
  const filteredFornecedores = (fornecedoresQuery.data || []).filter((f) =>
    f.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group by category
  const groupedByCategory = filteredFornecedores.reduce((acc, f) => {
    if (!acc[f.categoria]) {
      acc[f.categoria] = [];
    }
    acc[f.categoria].push(f);
    return acc;
  }, {} as Record<string, typeof filteredFornecedores>);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Fornecedores</h1>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-end flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <label className="text-sm font-medium">Categoria</label>
          <Select value={selectedCategoria || "all"} onValueChange={(v) => setSelectedCategoria(v === "all" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {CATEGORIAS.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="text-sm font-medium">Condomínio (opcional)</label>
          <Select value={selectedCondominioFilter?.toString() || "all"} onValueChange={(v) => setSelectedCondominioFilter(v === "all" ? null : parseInt(v))}>
            <SelectTrigger>
              <SelectValue placeholder="Todos os condomínios" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os condomínios</SelectItem>
              {condominios.map((c) => (
                <SelectItem key={c.id} value={c.id.toString()}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="text-sm font-medium">Pesquisar por nome</label>
          <Input
            placeholder="Digite o nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingId(null); setFormData({ categoria: "", nome: "", telefone: "", email: "", observacoes: "", condominioId: "" }); }}>
              Novo Fornecedor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar" : "Novo"} Fornecedor</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Condomínio *</label>
                <Select value={formData.condominioId} onValueChange={(v) => setFormData({ ...formData, condominioId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {condominios.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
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
      </div>

      {/* Grouped by Category */}
      <div className="space-y-8">
        {Object.entries(groupedByCategory).length === 0 ? (
          <div className="text-center text-gray-500 py-8">Nenhum fornecedor encontrado</div>
        ) : (
          Object.entries(groupedByCategory)
            .sort(([catA], [catB]) => catA.localeCompare(catB))
            .map(([categoria, fornecedoresList]) => (
              <div key={categoria} className="space-y-3">
                <h2 className="text-xl font-semibold text-gray-700">{categoria}</h2>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fornecedoresList.map((f) => (
                      <TableRow key={f.id}>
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
                                condominioId: f.condominioId.toString(),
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
              </div>
            ))
        )}
      </div>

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
