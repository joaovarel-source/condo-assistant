import { useState } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const toast = (opts: any) => {
  if (opts.variant === "destructive") {
    console.error(opts.title, opts.description);
  } else {
    console.log(opts.title, opts.description);
  }
};

export default function Contratos() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // State para novo contrato
  const [condominioId, setCondominioId] = useState<string>("");
  const [temContrato, setTemContrato] = useState(false);
  const [tipoServico, setTipoServico] = useState<"simples" | "premium">("simples");
  const [tempoRescisao, setTempoRescisao] = useState<"60_dias" | "90_dias">("60_dias");
  const [nomeFicheiro, setNomeFicheiro] = useState("");
  const [ficheiroUrl, setFicheiroUrl] = useState("");

  // Queries
  const { condominios } = useCondominios();
  const { data: contratos, refetch: refetchContratos } = trpc.contratos.listar.useQuery();
  const { data: detalhe } = trpc.contratos.obterPorId.useQuery(editingId || 0, {
    enabled: !!editingId,
  });

  // Mutations
  const criarMutation = trpc.contratos.criar.useMutation();
  const atualizarMutation = trpc.contratos.atualizar.useMutation();

  const handleAbrirModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setCondominioId("");
    setTemContrato(false);
    setTipoServico("simples");
    setTempoRescisao("60_dias");
    setNomeFicheiro("");
    setFicheiroUrl("");
    setIsOpen(true);
  };

  const handleEditar = (contrato: any) => {
    setIsEditing(true);
    setEditingId(contrato.id);
    setCondominioId(String(contrato.condominioId));
    setTemContrato(contrato.temContrato);
    setTipoServico(contrato.tipoServico);
    setTempoRescisao(contrato.tempoRescisao);
    setNomeFicheiro(contrato.nomeFicheiro || "");
    setFicheiroUrl(contrato.ficheiroUrl || "");
    setIsOpen(true);
  };

  const handleUploadPDF = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast({ title: "Erro", description: "Apenas ficheiros PDF são aceites", variant: "destructive" });
      return;
    }

    // Simular upload - em produção usar S3
    const url = URL.createObjectURL(file);
    setFicheiroUrl(url);
    setNomeFicheiro(file.name);
    toast({ title: "Sucesso", description: "PDF carregado com sucesso" });
  };

  const handleSubmit = async () => {
    if (!condominioId) {
      toast({ title: "Erro", description: "Selecione um condomínio", variant: "destructive" });
      return;
    }

    try {
      if (isEditing && editingId) {
        await atualizarMutation.mutateAsync({
          id: editingId,
          temContrato,
          tipoServico,
          tempoRescisao,
          ficheiroUrl: ficheiroUrl || undefined,
          nomeFicheiro: nomeFicheiro || undefined,
        });
        toast({ title: "Sucesso", description: "Contrato atualizado" });
      } else {
        await criarMutation.mutateAsync({
          condominioId: Number(condominioId),
          temContrato,
          tipoServico,
          tempoRescisao,
          ficheiroUrl: ficheiroUrl || undefined,
          nomeFicheiro: nomeFicheiro || undefined,
        });
        toast({ title: "Sucesso", description: "Contrato criado" });
      }
      setIsOpen(false);
      refetchContratos();
    } catch (error: any) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Contratos / Avenças</h1>
        <Button onClick={handleAbrirModal}>+ Novo Contrato</Button>
      </div>

      <div className="grid gap-4">
        {contratos?.map((c: any) => (
          <Card key={c.id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>{c.condominioNome}</span>
                <Button variant="outline" size="sm" onClick={() => handleEditar(c)}>
                  Editar
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Estado</p>
                  <p className="font-semibold">{c.temContrato ? "Com Contrato" : "Sem Contrato"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tipo</p>
                  <p className="font-semibold capitalize">{c.tipoServico}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tempo Rescisão</p>
                  <p className="font-semibold">{c.tempoRescisao.replace("_", " ")}</p>
                </div>
                {c.ficheiroUrl && (
                  <div>
                    <p className="text-sm text-gray-600">Ficheiro</p>
                    <a href={c.ficheiroUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      {c.nomeFicheiro || "Ver PDF"}
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Editar Contrato" : "Novo Contrato"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Condomínio *</label>
              <select
                value={condominioId}
                onChange={(e) => setCondominioId(e.target.value)}
                className="w-full border rounded px-3 py-2"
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
              <label className="block text-sm font-medium mb-2">Tem Contrato?</label>
              <select
                value={temContrato ? "sim" : "nao"}
                onChange={(e) => setTemContrato(e.target.value === "sim")}
                className="w-full border rounded px-3 py-2"
              >
                <option value="nao">Não</option>
                <option value="sim">Sim</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tipo de Serviço</label>
              <select
                value={tipoServico}
                onChange={(e) => setTipoServico(e.target.value as "simples" | "premium")}
                className="w-full border rounded px-3 py-2"
              >
                <option value="simples">Simples</option>
                <option value="premium">Premium</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tempo de Rescisão</label>
              <select
                value={tempoRescisao}
                onChange={(e) => setTempoRescisao(e.target.value as "60_dias" | "90_dias")}
                className="w-full border rounded px-3 py-2"
              >
                <option value="60_dias">60 dias</option>
                <option value="90_dias">90 dias</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Upload PDF</label>
              <input
                type="file"
                accept=".pdf"
                onChange={handleUploadPDF}
                className="w-full border rounded px-3 py-2"
              />
              {nomeFicheiro && <p className="text-sm text-gray-600 mt-2">Ficheiro: {nomeFicheiro}</p>}
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={criarMutation.isPending || atualizarMutation.isPending}>
                {isEditing ? "Atualizar" : "Criar"} Contrato
              </Button>
            </div>

            {editingId && editingId > 0 && (
              <AnexosPdf modulo="contratos" registoId={editingId} condominioId={condominioId ? Number(condominioId) : undefined} />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
