import { useState } from "react";
import AnexosPdf from "@/components/AnexosPdf";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type TipoContrato =
  | "elevadores"
  | "bombas_agua"
  | "contrato_greathouse"
  | "limpeza"
  | "eletricidade"
  | "manutencao_portoes"
  | "desinfestacao"
  | "jardinagem"
  | "seguros"
  | "outros";

const TIPO_CONTRATO_LABELS: Record<TipoContrato, string> = {
  elevadores: "Elevadores",
  bombas_agua: "Bombas de Água",
  contrato_greathouse: "Contrato Greathouse",
  limpeza: "Limpeza",
  eletricidade: "Eletricidade",
  manutencao_portoes: "Manutenção de Portões",
  desinfestacao: "Desinfestação",
  jardinagem: "Jardinagem",
  seguros: "Seguros",
  outros: "Outros",
};

export default function Contratos() {
  const toast = (opts: { title: string; description?: string; variant?: string }) => {
    if (opts.variant === "destructive") console.error(opts.title, opts.description);
    else console.log(opts.title, opts.description);
  };
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // State para formulário
  const [condominioId, setCondominioId] = useState<string>("");
  const [temContrato, setTemContrato] = useState(false);
  const [tipoContrato, setTipoContrato] = useState<TipoContrato | "">("");
  const [tempoRescisao, setTempoRescisao] = useState<"60_dias" | "90_dias">("60_dias");

  // Queries
  const { condominios } = useCondominios();
  const { data: contratos, refetch: refetchContratos } = trpc.contratos.listar.useQuery();

  // Mutations
  const criarMutation = trpc.contratos.criar.useMutation();
  const atualizarMutation = trpc.contratos.atualizar.useMutation();

  const handleAbrirModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setCondominioId("");
    setTemContrato(false);
    setTipoContrato("");
    setTempoRescisao("60_dias");
    setIsOpen(true);
  };

  const handleEditar = (contrato: any) => {
    setIsEditing(true);
    setEditingId(contrato.id);
    setCondominioId(String(contrato.condominioId));
    setTemContrato(contrato.temContrato);
    setTipoContrato(contrato.tipoContrato || "");
    setTempoRescisao(contrato.tempoRescisao || "60_dias");
    setIsOpen(true);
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
          tipoContrato: tipoContrato || undefined,
          tempoRescisao,
        });
        toast({ title: "Sucesso", description: "Contrato atualizado" });
      } else {
        const result = await criarMutation.mutateAsync({
          condominioId: Number(condominioId),
          temContrato,
          tipoServico: "simples", // campo legado mantido com valor padrão
          tipoContrato: tipoContrato || undefined,
          tempoRescisao,
        });
        // Após criar, mudar para modo edição para permitir anexar PDFs
        const newId = (result as any)?.insertId;
        if (newId) {
          setIsEditing(true);
          setEditingId(newId);
          toast({ title: "Contrato criado", description: "Pode agora anexar PDFs ao contrato." });
          refetchContratos();
          return; // mantém modal aberto em modo edição
        }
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
        <div>
          <h1 className="text-3xl font-bold">Contratos / Avenças</h1>
          <p className="text-muted-foreground mt-1">Gestão de contratos por tipo de serviço</p>
        </div>
        <Button onClick={handleAbrirModal}>+ Novo Contrato</Button>
      </div>

      <div className="grid gap-4">
        {contratos?.map((c: any) => (
          <Card key={c.id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>{c.condominioNome || `Condomínio #${c.condominioId}`}</span>
                <div className="flex gap-2 items-center">
                  {c.tipoContrato && (
                    <Badge variant="secondary">
                      {TIPO_CONTRATO_LABELS[c.tipoContrato as TipoContrato] || c.tipoContrato}
                    </Badge>
                  )}
                  <Button variant="outline" size="sm" onClick={() => handleEditar(c)}>
                    Editar
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Estado</p>
                  <p className="font-semibold">{c.temContrato ? "Com Contrato" : "Sem Contrato"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tempo de Rescisão</p>
                  <p className="font-semibold">{c.tempoRescisao?.replace("_", " ") || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!contratos || contratos.length === 0) && (
          <div className="text-center py-12 text-muted-foreground">
            Nenhum contrato registado. Clique em "Novo Contrato" para começar.
          </div>
        )}
      </div>

      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) { setIsOpen(false); refetchContratos(); } }}>
        <DialogContent className="max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>{isEditing ? "Editar Contrato" : "Novo Contrato"}</DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            <div>
              <label className="block text-sm font-medium mb-2">Condomínio *</label>
              <select
                value={condominioId}
                onChange={(e) => setCondominioId(e.target.value)}
                disabled={isEditing}
                className="w-full border rounded px-3 py-2 bg-background"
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
                className="w-full border rounded px-3 py-2 bg-background"
              >
                <option value="nao">Não</option>
                <option value="sim">Sim</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tipo de Contrato</label>
              <select
                value={tipoContrato}
                onChange={(e) => setTipoContrato(e.target.value as TipoContrato | "")}
                className="w-full border rounded px-3 py-2 bg-background"
              >
                <option value="">Selecione o tipo</option>
                {(Object.entries(TIPO_CONTRATO_LABELS) as [TipoContrato, string][]).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tempo de Rescisão</label>
              <select
                value={tempoRescisao}
                onChange={(e) => setTempoRescisao(e.target.value as "60_dias" | "90_dias")}
                className="w-full border rounded px-3 py-2 bg-background"
              >
                <option value="60_dias">60 dias</option>
                <option value="90_dias">90 dias</option>
              </select>
            </div>

            {/* Anexos PDF - só visível quando o contrato já existe */}
            {editingId && editingId > 0 ? (
              <div className="border-t pt-4">
                <AnexosPdf
                  modulo="contratos"
                  registoId={editingId}
                  condominioId={condominioId ? Number(condominioId) : undefined}
                />
              </div>
            ) : (
              <div className="border rounded p-3 bg-muted/30 text-sm text-muted-foreground">
                Grave primeiro o contrato para poder anexar PDFs.
              </div>
            )}
          </div>

          <div className="flex-shrink-0 flex gap-2 justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => { setIsOpen(false); refetchContratos(); }}>
              {isEditing ? "Fechar" : "Cancelar"}
            </Button>
            <Button onClick={handleSubmit} disabled={criarMutation.isPending || atualizarMutation.isPending}>
              {isEditing ? "Atualizar" : "Criar"} Contrato
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
