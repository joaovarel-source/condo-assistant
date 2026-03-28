import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Sinistros() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: sinistros, isLoading } = trpc.sinistros.listar.useQuery();

  const filteredSinistros = sinistros?.filter((s: any) =>
    s.descricao?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "pendente_externa": return "bg-yellow-100 text-yellow-800";
      case "analisado_externamente": return "bg-blue-100 text-blue-800";
      case "executado": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sinistros</h1>
          <p className="text-muted-foreground mt-2">Gestão de sinistros</p>
        </div>
        <Button>
          <AlertTriangle className="h-4 w-4 mr-2" />
          Novo Sinistro
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Carregando sinistros...</p>
          </CardContent>
        </Card>
      ) : filteredSinistros.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhum sinistro encontrado</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredSinistros.map((sinistro: any) => (
            <Card key={sinistro.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{sinistro.condominio?.nome}</CardTitle>
                    <CardDescription className="mt-1">{sinistro.descricao}</CardDescription>
                  </div>
                  <span className={`inline-block px-2 py-1 text-xs rounded ${getEstadoColor(sinistro.estadoAnalise)}`}>
                    {sinistro.estadoAnalise?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {sinistro.dataOcorrencia && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Data:</strong> {new Date(sinistro.dataOcorrencia).toLocaleDateString('pt-PT')}
                  </p>
                )}
                {sinistro.valor && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Valor:</strong> €{parseFloat(sinistro.valor).toFixed(2)}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1">Ver Detalhe</Button>
                  <Button variant="outline" size="sm" className="flex-1">Editar</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
