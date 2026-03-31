import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Building2, Search, Edit2, Eye } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

// Normalizar dados do Improxy para formato esperado pelo frontend
function normalizeCondominio(c: any) {
  return {
    id: c.id,
    codigo: c.code ?? "",
    nome: c.name ?? "Sem nome",
    morada: c.address ?? "",
    cidade: c.city ?? "",
    nif: c.vatNumber ?? "",
    numeroFracoes: c.numberOfUnits ?? 0,
    ativo: true, // Improxy não tem campo ativo, assume sempre ativo
    endereco: c.address ?? "",
    contactoPrincipal: "",
    emailCondominio: "",
    improxyId: c.improxyId,
  };
}

export default function Condominios() {
  const [searchTerm, setSearchTerm] = useState("");
  const [, navigate] = useLocation();
  const { data: condominios, isLoading } = trpc.condominios.list.useQuery();

  // Normalizar dados e filtrar com proteção contra undefined
  const filteredCondominios = (condominios ?? [])
    .map(normalizeCondominio)
    .filter((c) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (c.nome ?? "").toLowerCase().includes(searchLower) ||
        (c.cidade ?? "").toLowerCase().includes(searchLower) ||
        (c.codigo ?? "").toString().toLowerCase().includes(searchLower) ||
        (c.morada ?? "").toLowerCase().includes(searchLower)
      );
    });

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
        <Button disabled>
          <Building2 className="h-4 w-4 mr-2" />
          Novo Condomínio
        </Button>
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
              {condominios?.length === 0 ? "Nenhum condomínio importado do Improxy" : "Nenhum condomínio encontrado"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredCondominios.map((condominio) => (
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
                      {condominio.numeroFracoes ? `${condominio.numeroFracoes} frações` : "Sem frações registadas"}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    {condominio.ativo ? (
                      <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-block px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                        Inativo
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {condominio.morada && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Morada:</strong> {condominio.morada}
                  </p>
                )}
                {condominio.nif && (
                  <p className="text-sm text-muted-foreground">
                    <strong>NIF:</strong> {condominio.nif}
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
