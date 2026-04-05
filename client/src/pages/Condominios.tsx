import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Building2, Search, Edit2, Eye } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const condominioSchema = z.object({
  codigo: z.string().min(1, "Código obrigatório"),
  nome: z.string().min(1, "Nome obrigatório"),
  morada: z.string().min(1, "Morada obrigatória"),
  nif: z.string().optional(),
  endereco: z.string().optional(),
  cidade: z.string().optional(),
  codigoPostal: z.string().optional(),
  contactoPrincipal: z.string().optional(),
  emailCondominio: z.string().optional(),
  telefonePrincipal: z.string().optional(),
  numeroFracoes: z.coerce.number().int().optional(),
  zonas: z.coerce.number().int().optional(),
  seguroColetivo: z.boolean().optional(),
  iban: z.string().optional(),
  gestor: z.string().optional(),
  administracaoInterna: z.boolean().optional(),
  estado: z.enum(["ativo", "inativo", "suspenso"]).optional(),
  notas: z.string().optional(),
  ativo: z.boolean().optional(),
}) as any;

type CondominioFormData = z.infer<typeof condominioSchema>;

export default function Condominios() {
  const [searchTerm, setSearchTerm] = useState("");
  const [, navigate] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data: condominios, isLoading, refetch } = trpc.condominios.list.useQuery() as any;
  const createMutation = trpc.condominios.create.useMutation();
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CondominioFormData>({
    resolver: zodResolver(condominioSchema),
  });

  const estado = watch("estado");

  const onSubmit = async (data: any) => {
    try {
      await createMutation.mutateAsync(data as any);
      toast.success("Condomínio criado com sucesso!");
      reset();
      setIsDialogOpen(false);
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "Erro ao criar condomínio");
    }
  };

  // Filtrar com proteção contra undefined
  const filteredCondominios = (condominios ?? [])
    .filter((c: any) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (c.nome ?? "").toLowerCase().includes(searchLower) ||
        (c.cidade ?? "").toLowerCase().includes(searchLower) ||
        (c.codigo ?? "").toString().toLowerCase().includes(searchLower) ||
        (c.morada ?? "").toLowerCase().includes(searchLower)
      );
    })
    .sort((a: any, b: any) => (a.codigo ?? "").localeCompare(b.codigo ?? ""));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Condomínios</h1>
          <p className="text-muted-foreground mt-2">
            Gestão centralizada de condomínios
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Building2 className="h-4 w-4 mr-2" />
              Novo Condomínio
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Criar Novo Condomínio</DialogTitle>
              <DialogDescription>
                Preencha os dados do condomínio. Os campos marcados com * são obrigatórios.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Seção 1: Dados Base */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Dados Base</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="codigo">Código *</Label>
                    <Input
                      id="codigo"
                      placeholder="Ex: COND-001"
                      {...register("codigo")}
                      className={errors.codigo ? "border-red-500" : ""}
                    />
                    {errors.codigo && (
                      <p className="text-red-500 text-xs mt-1">{String(errors.codigo.message)}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="nome">Nome / Designação *</Label>
                    <Input
                      id="nome"
                      placeholder="Ex: Condomínio Central"
                      {...register("nome")}
                      className={errors.nome ? "border-red-500" : ""}
                    />
                    {errors.nome && (
                      <p className="text-red-500 text-xs mt-1">{String(errors.nome.message)}</p>
                    )}
                  </div>
                </div>
                <div>
                  <Label htmlFor="morada">Morada *</Label>
                  <Input
                    id="morada"
                    placeholder="Ex: Rua da Paz, 123"
                    {...register("morada")}
                    className={errors.morada ? "border-red-500" : ""}
                  />
                  {errors.morada && (
                    <p className="text-red-500 text-xs mt-1">{String(errors.morada.message)}</p>
                  )}
                </div>
              </div>

              {/* Seção 2: Localização */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Localização</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="endereco">Endereço</Label>
                    <Input
                      id="endereco"
                      placeholder="Complemento de endereço"
                      {...register("endereco")}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cidade">Localidade</Label>
                    <Input
                      id="cidade"
                      placeholder="Ex: Lisboa"
                      {...register("cidade")}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="codigoPostal">Código Postal</Label>
                    <Input
                      id="codigoPostal"
                      placeholder="Ex: 1000-001"
                      {...register("codigoPostal")}
                    />
                  </div>
                  <div>
                    <Label htmlFor="nif">NIF / NIPC</Label>
                    <Input
                      id="nif"
                      placeholder="Ex: 123456789"
                      {...register("nif")}
                    />
                  </div>
                </div>
              </div>

              {/* Seção 3: Contactos */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Contactos</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contactoPrincipal">Contacto Principal</Label>
                    <Input
                      id="contactoPrincipal"
                      placeholder="Nome ou empresa"
                      {...register("contactoPrincipal")}
                    />
                  </div>
                  <div>
                    <Label htmlFor="telefonePrincipal">Telefone</Label>
                    <Input
                      id="telefonePrincipal"
                      placeholder="Ex: 21 1234567"
                      {...register("telefonePrincipal")}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="emailCondominio">Email</Label>
                  <Input
                    id="emailCondominio"
                    type="email"
                    placeholder="Ex: info@condominio.pt"
                    {...register("emailCondominio")}
                  />
                </div>
              </div>

              {/* Seção 4: Dados Operacionais */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Dados Operacionais</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="numeroFracoes">Número de Frações</Label>
                    <Input
                      id="numeroFracoes"
                      type="number"
                      placeholder="Ex: 50"
                      {...register("numeroFracoes")}
                    />
                  </div>
                  <div>
                    <Label htmlFor="zonas">Zonas</Label>
                    <Input
                      id="zonas"
                      type="number"
                      placeholder="Ex: 3"
                      {...register("zonas")}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="gestor">Gestor / Administrador</Label>
                    <Input
                      id="gestor"
                      placeholder="Nome do gestor"
                      {...register("gestor")}
                    />
                  </div>
                  <div>
                    <Label htmlFor="iban">IBAN</Label>
                    <Input
                      id="iban"
                      placeholder="Ex: PT50 0001 0000 0000 0000 0000 0"
                      {...register("iban")}
                    />
                  </div>
                </div>
              </div>

              {/* Seção 5: Estado e Configurações */}
              <div className="space-y-3 border-b pb-4">
                <h3 className="font-semibold text-sm">Estado e Configurações</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="estado">Estado</Label>
                    <Select
                      value={estado || "ativo"}
                      onValueChange={(value) => setValue("estado", value as any)}
                    >
                      <SelectTrigger id="estado">
                        <SelectValue placeholder="Selecione o estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="inativo">Inativo</SelectItem>
                        <SelectItem value="suspenso">Suspenso</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register("administracaoInterna")}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Administração Interna</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Seção 6: Observações */}
              <div className="space-y-3">
                <h3 className="font-semibold text-sm">Observações</h3>
                <Textarea
                  placeholder="Notas adicionais sobre o condomínio..."
                  {...register("notas")}
                  className="min-h-24"
                />
              </div>

              {/* Botões */}
              <div className="flex gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    reset();
                    setIsDialogOpen(false);
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-1"
                >
                  {createMutation.isPending ? "Guardando..." : "Guardar Condomínio"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por nome, código, cidade ou morada..."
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
            <p className="text-muted-foreground">Carregando condomínios...</p>
          </CardContent>
        </Card>
      ) : filteredCondominios.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">
              {condominios?.length === 0
                ? "Nenhum condomínio criado ainda"
                : "Nenhum condomínio encontrado"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredCondominios.map((condominio: any) => (
            <Card key={condominio.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{condominio.nome}</CardTitle>
                      {condominio.codigo && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          Código: {condominio.codigo}
                        </span>
                      )}
                    </div>
                    <CardDescription className="mt-1">
                      {condominio.cidade && `${condominio.cidade} • `}
                      {condominio.estado === "ativo" ? "Ativo" : condominio.estado}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    {condominio.estado === "ativo" ? (
                      <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-block px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                        {condominio.estado}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {(condominio.morada || condominio.endereco) && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Morada:</strong> {condominio.morada || condominio.endereco}
                  </p>
                )}
                {(condominio.nif || (condominio as any).vatNumber) && (
                  <p className="text-sm text-muted-foreground">
                    <strong>NIF:</strong> {condominio.nif || (condominio as any).vatNumber}
                  </p>
                )}
                {(condominio.numeroFracoes || (condominio as any).isPremium) && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Frações:</strong> {condominio.numeroFracoes || "N/A"}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/condominio/${condominio.id}`)}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Ver Detalhe
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/condominio/${condominio.id}`)}
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Editar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Resumo */}
      {filteredCondominios.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Total: <strong>{filteredCondominios.length}</strong> condomínios
              {searchTerm && ` (filtrados de ${condominios?.length ?? 0})`}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
