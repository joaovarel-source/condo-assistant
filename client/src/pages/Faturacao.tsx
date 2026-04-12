import { useState } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useCondominios } from "@/hooks/useCondominios";
import { toast } from "sonner";

const faturacaoSchema = z.object({
  condominioId: z.number(),
  banco: z.string().optional(),
  codigoEmpresa: z.string().optional(),
  codigoUtilizador: z.string().optional(),
  password: z.string().optional(),
  token: z.string().optional(),
  fornecedores: z.string().optional(),
  contactosAdministracao: z.string().optional(),
  saldoData: z.string().optional(),
  observacoes: z.string().optional(),
});

type FaturacaoFormData = z.infer<typeof faturacaoSchema>;

export default function Faturacao() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedFaturacao, setSelectedFaturacao] = useState<any>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: faturacoes, isLoading, refetch } = trpc.faturacao.listar.useQuery();
  const { condominios } = useCondominios();
  const createMutation = trpc.faturacao.criar.useMutation();
  const updateMutation = trpc.faturacao.atualizar.useMutation();
  const getDetailQuery = trpc.faturacao.obterPorId.useQuery(selectedFaturacao?.id || 0, {
    enabled: !!selectedFaturacao?.id,
  });

  const { register, handleSubmit, reset, setValue } = useForm<FaturacaoFormData>({
    resolver: zodResolver(faturacaoSchema),
  });

  const onSubmit = async (data: FaturacaoFormData) => {
    try {
      if (isEditMode && selectedFaturacao?.id) {
        await updateMutation.mutateAsync({
          id: selectedFaturacao.id,
          ...data,
        });
        console.log("Faturação atualizada com sucesso");
      } else {
        await createMutation.mutateAsync(data);
        console.log("Faturação criada com sucesso");
      }
      setIsCreateOpen(false);
      setIsEditMode(false);
      reset();
      refetch();
    } catch (error: any) {
      console.error("Erro:", error.message);
      toast.error("Erro ao criar/atualizar faturação: " + error.message);
    }
  };

  const handleEdit = (fat: any) => {
    setSelectedFaturacao(fat);
    setIsEditMode(true);
    setIsCreateOpen(true);
    setValue("condominioId", fat.condominioId);
    setValue("banco", fat.banco || "");
    setValue("codigoEmpresa", fat.codigoEmpresa || "");
    setValue("codigoUtilizador", fat.codigoUtilizador || "");
    setValue("password", fat.password || "");
    setValue("token", fat.token || "");
    setValue("fornecedores", fat.fornecedores || "");
    setValue("contactosAdministracao", fat.contactosAdministracao || "");
    setValue("saldoData", fat.saldoData || "");
    setValue("observacoes", fat.observacoes || "");
  };

  // Sort by condominio code
  const sortedFaturacoes = faturacoes
    ?.sort((a, b) => {
      const codeA = parseInt(a.condominioCode || "0") || 0;
      const codeB = parseInt(b.condominioCode || "0") || 0;
      return codeA - codeB;
    })
    .filter((fat) =>
      !searchTerm ||
      fat.condominioNome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fat.banco?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fat.fornecedores?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Faturação</h1>
        <Button onClick={() => {
          setIsEditMode(false);
          setSelectedFaturacao(null);
          reset();
          setIsCreateOpen(true);
        }}>+ Nova Faturação</Button>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Pesquisar por condomínio, banco ou fornecedores..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-8">Carregando faturações...</div>
      ) : sortedFaturacoes.length === 0 ? (
        <div className="text-center py-8 text-gray-500">Nenhuma faturação encontrada</div>
      ) : (
        <div className="space-y-4">
          {sortedFaturacoes.map((fat) => (
            <Card key={fat.id} className="p-4 cursor-pointer hover:bg-gray-50" onClick={() => setSelectedFaturacao(fat)}>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                <div>
                  <p className="text-sm text-gray-600">Condomínio</p>
                  <p className="font-semibold">{fat.condominioNome || `Cond. ${fat.condominioId}`}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Banco</p>
                  <p className="font-semibold">{fat.banco || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Código Empresa</p>
                  <p className="font-semibold">{fat.codigoEmpresa || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Fornecedores</p>
                  <p className="font-semibold">{fat.fornecedores || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Saldo/Data</p>
                  <p className="font-semibold">{fat.saldoData || "-"}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Editar Faturação" : "Nova Faturação"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Condomínio *</label>
              <select {...register("condominioId", { valueAsNumber: true })} className="w-full border rounded p-2">
                <option value="">Selecione um condomínio</option>
                {condominios.map((cond) => (
                  <option key={cond.id} value={cond.id}>
                    {cond.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Banco</label>
                <Input {...register("banco")} placeholder="Banco" />
              </div>
              <div>
                <label className="block text-sm font-medium">Código Empresa</label>
                <Input {...register("codigoEmpresa")} placeholder="Código" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Código Utilizador</label>
                <Input {...register("codigoUtilizador")} placeholder="Utilizador" />
              </div>
              <div>
                <label className="block text-sm font-medium">Password</label>
                <Input {...register("password")} type="password" placeholder="Password" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium">Token</label>
              <Input {...register("token")} placeholder="Token" />
            </div>

            <div>
              <label className="block text-sm font-medium">Fornecedores</label>
              <Textarea {...register("fornecedores")} placeholder="Fornecedores" rows={2} />
            </div>

            <div>
              <label className="block text-sm font-medium">Contactos Administração</label>
              <Textarea {...register("contactosAdministracao")} placeholder="Contactos" rows={2} />
            </div>

            <div>
              <label className="block text-sm font-medium">Saldo/Data</label>
              <Input {...register("saldoData")} placeholder="Saldo/Data" />
            </div>

            <div>
              <label className="block text-sm font-medium">Observações</label>
              <Textarea {...register("observacoes")} placeholder="Observações" rows={3} />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => {
                setIsCreateOpen(false);
                setIsEditMode(false);
                reset();
              }}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {isEditMode ? "Atualizar" : "Criar"} Faturação
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      {selectedFaturacao && getDetailQuery.data && (
        <Dialog open={!!selectedFaturacao && !isEditMode} onOpenChange={() => setSelectedFaturacao(null)}>
          <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
            <DialogHeader>
              <DialogTitle>Detalhe da Faturação</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Identificação Base */}
              <div>
                <h3 className="font-bold mb-2">Identificação Base</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Condomínio</p>
                    <p className="font-semibold">{getDetailQuery.data.condominioNome}</p>
                  </div>
                </div>
              </div>

              {/* Banco e Acessos */}
              <div>
                <h3 className="font-bold mb-2">Banco e Acessos</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Banco</p>
                    <p className="font-semibold">{getDetailQuery.data.banco || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Código Empresa</p>
                    <p className="font-semibold">{getDetailQuery.data.codigoEmpresa || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Código Utilizador</p>
                    <p className="font-semibold">{getDetailQuery.data.codigoUtilizador || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Password</p>
                    <p className="font-semibold">{getDetailQuery.data.password ? "***" : "-"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-600">Token</p>
                    <p className="font-semibold">{getDetailQuery.data.token ? "***" : "-"}</p>
                  </div>
                </div>
              </div>

              {/* Fornecedores / Pagamentos */}
              <div>
                <h3 className="font-bold mb-2">Fornecedores / Pagamentos</h3>
                <div className="text-sm">
                  <p className="text-gray-600">Fornecedores</p>
                  <p className="font-semibold whitespace-pre-wrap">{getDetailQuery.data.fornecedores || "-"}</p>
                </div>
              </div>

              {/* Contactos Administração */}
              <div>
                <h3 className="font-bold mb-2">Contactos Administração</h3>
                <div className="text-sm">
                  <p className="text-gray-600">Contactos</p>
                  <p className="font-semibold whitespace-pre-wrap">{getDetailQuery.data.contactosAdministracao || "-"}</p>
                </div>
              </div>

              {/* Controlo Financeiro */}
              <div>
                <h3 className="font-bold mb-2">Controlo Financeiro</h3>
                <div className="text-sm">
                  <p className="text-gray-600">Saldo/Data</p>
                  <p className="font-semibold">{getDetailQuery.data.saldoData || "-"}</p>
                </div>
              </div>

              {/* Observações */}
              <div>
                <h3 className="font-bold mb-2">Observações</h3>
                <p className="text-sm whitespace-pre-wrap">{getDetailQuery.data.observacoes || "-"}</p>
              </div>

              {selectedFaturacao && (
                <AnexosPdf modulo="faturacao" registoId={selectedFaturacao?.id} condominioId={getDetailQuery.data?.condominioId} />
              )}

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setSelectedFaturacao(null)}>
                  Fechar
                </Button>
                <Button onClick={() => handleEdit(getDetailQuery.data)}>
                  Editar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
