import { useState, useEffect } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function Chaves() {
  const [registos, setRegistos] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    condominioId: "",
    data: "",
    levantou: "",
    entrega: "",
    observacoes: "",
  });

  const { data: listaRegistos, isLoading } = trpc.chaves.listar.useQuery();
  const { condominios } = useCondominios();
  const criarMutation = trpc.chaves.criar.useMutation();
  const atualizarMutation = trpc.chaves.atualizar.useMutation();
  const eliminarMutation = trpc.chaves.eliminar.useMutation();

  useEffect(() => {
    if (listaRegistos) setRegistos(listaRegistos);
  }, [listaRegistos]);

  const handleOpenModal = (registo?: any) => {
    if (registo) {
      setEditingId(registo.id);
      setFormData({
        condominioId: registo.condominioId.toString(),
        data: registo.data ? registo.data.split("T")[0] : "",
        levantou: registo.levantou || "",
        entrega: registo.entrega || "",
        observacoes: registo.observacoes || "",
      });
    } else {
      setEditingId(null);
      setFormData({
        condominioId: "",
        data: "",
        levantou: "",
        entrega: "",
        observacoes: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      condominioId: "",
      data: "",
      levantou: "",
      entrega: "",
      observacoes: "",
    });
  };

  const handleSave = async () => {
    if (!formData.condominioId) {
      alert("Selecione um condomínio");
      return;
    }

    try {
      if (editingId) {
        await atualizarMutation.mutateAsync({
          id: editingId,
          condominioId: parseInt(formData.condominioId),
          data: formData.data || undefined,
          levantou: formData.levantou || undefined,
          entrega: formData.entrega || undefined,
          observacoes: formData.observacoes || undefined,
        });
      } else {
        await criarMutation.mutateAsync({
          condominioId: parseInt(formData.condominioId),
          data: formData.data || undefined,
          levantou: formData.levantou || undefined,
          entrega: formData.entrega || undefined,
          observacoes: formData.observacoes || undefined,
        });
      }
      handleCloseModal();
      window.location.reload();
    } catch (error) {
      console.error("Erro ao guardar:", error);
      alert("Erro ao guardar registo");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Tem certeza que deseja eliminar este registo?")) {
      try {
        await eliminarMutation.mutateAsync(id);
        setRegistos(registos.filter((r) => r.id !== id));
      } catch (error) {
        console.error("Erro ao eliminar:", error);
        alert("Erro ao eliminar registo");
      }
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (isLoading) return <div className="p-8">Carregando...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Chaves</h1>
        <Button onClick={() => handleOpenModal()}>+ Novo Registo</Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border border-gray-300 p-3 text-left">Prédio</th>
              <th className="border border-gray-300 p-3 text-left">Data</th>
              <th className="border border-gray-300 p-3 text-left">Levantou</th>
              <th className="border border-gray-300 p-3 text-left">Entrega</th>
              <th className="border border-gray-300 p-3 text-left">Observações</th>
              <th className="border border-gray-300 p-3 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {registos.map((registo) => (
              <tr key={registo.id} className="hover:bg-gray-50">
                <td className="border border-gray-300 p-3">
                  {registo.condominioNome}
                </td>
                <td className="border border-gray-300 p-3">
                  {registo.data
                    ? new Date(registo.data).toLocaleDateString("pt-PT")
                    : "-"}
                </td>
                <td className="border border-gray-300 p-3">
                  {registo.levantou || "-"}
                </td>
                <td className="border border-gray-300 p-3">
                  {registo.entrega || "-"}
                </td>
                <td className="border border-gray-300 p-3 max-w-xs truncate">
                  {registo.observacoes || "-"}
                </td>
                <td className="border border-gray-300 p-3 text-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenModal(registo)}
                    className="mr-2"
                  >
                    Editar
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(registo.id)}
                  >
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar Registo" : "Novo Registo de Chaves"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Prédio *</label>
              <select
                value={formData.condominioId}
                onChange={(e) =>
                  handleInputChange("condominioId", e.target.value)
                }
                className="w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Selecione um condomínio</option>
                {condominios.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Data</label>
              <input
                type="date"
                value={formData.data}
                onChange={(e) => handleInputChange("data", e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Levantou</label>
              <input
                type="text"
                value={formData.levantou}
                onChange={(e) => handleInputChange("levantou", e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Entrega</label>
              <input
                type="text"
                value={formData.entrega}
                onChange={(e) => handleInputChange("entrega", e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Observações
              </label>
              <textarea
                value={formData.observacoes}
                onChange={(e) =>
                  handleInputChange("observacoes", e.target.value)
                }
                className="w-full border border-gray-300 rounded px-3 py-2 h-24"
              />
            </div>
          </div>

          {editingId && editingId > 0 && (
            <AnexosPdf modulo="chaves" registoId={editingId} condominioId={formData.condominioId ? Number(formData.condominioId) : undefined} />
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>
              {editingId ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
