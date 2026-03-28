import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Users, Search, Calendar } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Assembleias() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: assembleias, isLoading } = trpc.assembleias.listar.useQuery();

  const filteredAssembleias = assembleias?.filter((a: any) =>
    a.condominio?.nome.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assembleias</h1>
          <p className="text-muted-foreground mt-2">
            Gestão de assembleias de condomínios
          </p>
        </div>
        <Button>
          <Users className="h-4 w-4 mr-2" />
          Nova Assembleia
        </Button>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por condomínio..."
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
            <p className="text-muted-foreground">Carregando assembleias...</p>
          </CardContent>
        </Card>
      ) : filteredAssembleias.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhuma assembleia encontrada</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredAssembleias.map((assembleia: any) => (
            <Card key={assembleia.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{assembleia.condominio?.nome}</CardTitle>
                    <CardDescription className="mt-1 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(assembleia.dataAssembleia).toLocaleDateString('pt-PT')}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {assembleia.local && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Local:</strong> {assembleia.local}
                  </p>
                )}
                {assembleia.hora && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Hora:</strong> {assembleia.hora}
                  </p>
                )}
                {assembleia.observacoes && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Observações:</strong> {assembleia.observacoes}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Ver Detalhe
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Editar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
