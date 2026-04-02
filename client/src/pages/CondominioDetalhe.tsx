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

  // Condomínios do Improxy são apenas leitura
  const updateMutation = {
    mutateAsync: async () => {
      toast.info("Condomínios do Improxy são apenas leitura");
    }
  } as any;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<EditCondominioInput>();

  const handleEdit = () => {
    if (condominio) {
      setValue("nome", condominio.name);
      setValue("nif", condominio.vatNumber || "");
      setValue("endereco", condominio.address || "");
      setValue("cidade", condominio.city || "");
      setValue("codigoPostal", condominio.zipCode || "");
      setValue("contactoPrincipal", "");
      setValue("emailCondominio", "");
      setValue("telefonePrincipal", "");
      setValue("numeroFracoes", undefined);
      setValue("administracaoInterna", false);
      setValue("estado", "ativo");
      setValue("notas", "");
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
            <h1 className="text-3xl font-bold tracking-tight">{condominio.name}</h1>
            <div className="flex gap-2 mt-2">
              <Badge className="bg-green-100 text-green-800 text-xs">
                Ativo
              </Badge>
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
              <p className="text-sm text-muted-foreground">Endereço</p>
              <p className="font-medium break-words">{condominio.address || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Localidade</p>
              <p className="font-medium">{condominio.city || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Código Postal</p>
              <p className="font-medium">{condominio.zipCode || "-"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dados Fiscais/Administrativos */}
      {condominio && (condominio as any)?.id && <Card>
        <CardHeader>
          <CardTitle>Dados Fiscais/Administrativos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">NIF</p>
              <p className="font-medium">{condominio.vatNumber || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tipo</p>
              <p className="font-medium">
                {condominio.isPremium ? "Premium" : "Standard"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      }

      {/* Contactos */}
      {condominio && <Card>
        <CardHeader>
          <CardTitle>Contactos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Código</p>
              <p className="font-medium break-words">{condominio.code || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">NIF</p>
              <p className="font-medium break-words">{condominio.vatNumber || "-"}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      }

      {/* Dados Adicionais */}
      {condominio && (condominio.isPremium !== undefined || condominio.managers) && (
        <Card>
          <CardHeader>
            <CardTitle>Dados Adicionais</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Tipo de Condomínio</p>
                <p className="font-medium">{condominio.isPremium ? "Premium" : "Standard"}</p>
              </div>
            </div>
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
