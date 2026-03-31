import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit2, Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type EditCondominioInput = {
  nome: string;
  nif?: string;
  endereco?: string;
  cidade?: string;
  codigoPostal?: string;
  contactoPrincipal?: string;
  emailCondominio?: string;
  telefonePrincipal?: string;
  numeroFracoes?: number;
  administracaoInterna?: boolean;
  estado?: "ativo" | "inativo" | "suspenso";
  notas?: string;
};

export default function CondominioDetalhe() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [, navigate] = useLocation();
  const [editOpen, setEditOpen] = useState(false);
  const condominioId = parseInt(id || "0");

  const { data: condominio, isLoading, refetch } = trpc.condominios.get.useQuery({
    id: condominioId,
  });

  const updateMutation = trpc.condominios.update.useMutation({
    onSuccess: () => {
      toast.success("Condomínio atualizado com sucesso");
      setEditOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<EditCondominioInput>();

  const handleEdit = () => {
    if (condominio) {
      setValue("nome", condominio.nome);
      setValue("nif", condominio.nif || "");
      setValue("endereco", condominio.endereco || "");
      setValue("cidade", condominio.cidade || "");
      setValue("codigoPostal", condominio.codigoPostal || "");
      setValue("contactoPrincipal", condominio.contactoPrincipal || "");
      setValue("emailCondominio", condominio.emailCondominio || "");
      setValue("telefonePrincipal", condominio.telefonePrincipal || "");
      setValue("numeroFracoes", condominio.numeroFracoes || undefined);
      setValue("administracaoInterna", condominio.administracaoInterna || false);
      setValue("estado", condominio.estado || "ativo");
      setValue("notas", condominio.notas || "");
      setEditOpen(true);
    }
  };

  const onSubmit = (data: any) => {
    updateMutation.mutate({
      id: condominioId,
      ...data,
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate("/condominios")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Skeleton className="h-8 w-64" />
        </div>
        <Card>
          <CardContent className="pt-6 space-y-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-20 w-full" />)}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!condominio) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate("/condominios")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">Condomínio não encontrado</h1>
        </div>
      </div>
    );
  }

  const getEstadoColor = (estado: string | null) => {
    switch (estado) {
      case "ativo":
        return "bg-green-100 text-green-800";
      case "inativo":
        return "bg-gray-100 text-gray-800";
      case "suspenso":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate("/condominios")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{condominio.nome}</h1>
            <div className="flex gap-2 mt-2">
              <Badge className={`text-xs ${getEstadoColor(condominio.estado)}`}>
                {condominio.estado || "ativo"}
              </Badge>
              {condominio.administracaoInterna && (
                <Badge className="bg-blue-100 text-blue-800 text-xs">
                  Administração Interna
                </Badge>
              )}
            </div>
          </div>
        </div>
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleEdit} style={{ backgroundColor: "#d91cf2" }}>
              <Edit2 className="mr-2 h-4 w-4" />
              Editar
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Condomínio</DialogTitle>
              <DialogDescription>
                Altere os dados do condomínio
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit((data: any) => onSubmit(data))} className="space-y-4 px-6">
              {/* Dados Gerais */}
              <div className="border-b pb-4">
                <h3 className="text-sm font-semibold mb-3">Dados Gerais</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Nome *</label>
                    <Input
                      {...register("nome")}
                      placeholder="Nome do condomínio"
                      className="break-words"
                    />
                    {errors.nome && (
                      <p className="text-xs text-red-500 mt-1">{errors.nome.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Morada</label>
                    <Input
                      {...register("endereco")}
                      placeholder="Endereço completo"
                      className="break-words"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Código Postal</label>
                      <Input
                        {...register("codigoPostal")}
                        placeholder="1000-001"
                        className="break-words"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Localidade</label>
                      <Input
                        {...register("cidade")}
                        placeholder="Lisboa"
                        className="break-words"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Dados Fiscais/Administrativos */}
              <div className="border-b pb-4">
                <h3 className="text-sm font-semibold mb-3">Dados Fiscais/Administrativos</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">NIF</label>
                    <Input
                      {...register("nif")}
                      placeholder="123456789"
                      className="break-words"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Número de Frações</label>
                      <Input
                        {...register("numeroFracoes")}
                        type="number"
                        placeholder="0"
                        className="break-words"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Estado</label>
                      <select
                        {...register("estado")}
                        className="w-full px-3 py-2 border rounded-md break-words"
                      >
                        <option value="">Selecione...</option>
                        <option value="ativo">Ativo</option>
                        <option value="inativo">Inativo</option>
                        <option value="suspenso">Suspenso</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      {...register("administracaoInterna")}
                      className="h-4 w-4"
                    />
                    <label className="text-sm font-medium">Administração Interna</label>
                  </div>
                </div>
              </div>

              {/* Contactos */}
              <div className="border-b pb-4">
                <h3 className="text-sm font-semibold mb-3">Contactos</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Contacto Principal</label>
                    <Input
                      {...register("contactoPrincipal")}
                      placeholder="Nome ou empresa"
                      className="break-words"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Email</label>
                      <Input
                        {...register("emailCondominio")}
                        type="email"
                        placeholder="email@exemplo.com"
                        className="break-words"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Telefone</label>
                      <Input
                        {...register("telefonePrincipal")}
                        placeholder="21 1234567"
                        className="break-words"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Observações */}
              <div>
                <label className="text-sm font-medium mb-2 block">Observações</label>
                <Textarea
                  {...register("notas")}
                  placeholder="Notas adicionais sobre o condomínio"
                  rows={4}
                  className="resize-none break-words"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t">
                <Button variant="outline" onClick={() => setEditOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Guardando..." : "Guardar alterações"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Dados Gerais */}
      <Card>
        <CardHeader>
          <CardTitle>Dados Gerais</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Morada</p>
              <p className="font-medium break-words">{condominio.endereco || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Localidade</p>
              <p className="font-medium">{condominio.cidade || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Código Postal</p>
              <p className="font-medium">{condominio.codigoPostal || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Número de Frações</p>
              <p className="font-medium">{condominio.numeroFracoes || "-"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dados Fiscais/Administrativos */}
      <Card>
        <CardHeader>
          <CardTitle>Dados Fiscais/Administrativos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">NIF</p>
              <p className="font-medium">{condominio.nif || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Estado</p>
              <p className="font-medium">
                <Badge className={`text-xs ${getEstadoColor(condominio.estado)}`}>
                  {condominio.estado || "ativo"}
                </Badge>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Administração Interna</p>
              <p className="font-medium">
                {condominio.administracaoInterna ? "Sim" : "Não"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Data de Constituição</p>
              <p className="font-medium">
                {condominio.dataConstituicao
                  ? new Date(condominio.dataConstituicao).toLocaleDateString("pt-PT")
                  : "-"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contactos */}
      <Card>
        <CardHeader>
          <CardTitle>Contactos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Contacto Principal</p>
              <p className="font-medium break-words">{condominio.contactoPrincipal || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium break-words">{condominio.emailCondominio || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Telefone</p>
              <p className="font-medium">{condominio.telefonePrincipal || "-"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Observações */}
      {condominio.notas && (
        <Card>
          <CardHeader>
            <CardTitle>Observações</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm break-words whitespace-pre-wrap">{condominio.notas}</p>
          </CardContent>
        </Card>
      )}

      {/* Metadata */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
            <div>
              <p>Criado em:</p>
              <p>{new Date(condominio.createdAt).toLocaleDateString("pt-PT")}</p>
            </div>
            <div>
              <p>Atualizado em:</p>
              <p>{new Date(condominio.updatedAt).toLocaleDateString("pt-PT")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
