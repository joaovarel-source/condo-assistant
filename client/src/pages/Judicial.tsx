import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Scale, Search, Badge } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Judicial() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: processos, isLoading } = trpc.judicial.listar.useQuery();

  const filteredProcessos = processos?.filter((p: any) =>
    p.condominio?.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tipoProcesso?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "aberto":
        return "bg-blue-100 text-blue-800";
      case "em_curso":
        return "bg-yellow-100 text-yellow-800";
      case "resolvido":
        return "bg-green-100 text-green-800";
      case "fechado":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Processos Judiciais</h1>
          <p className="text-muted-foreground mt-2">
            Gestão de processos judiciais
          </p>
        </div>
        <Button>
          <Scale className="h-4 w-4 mr-2" />
          Novo Processo
        </Button>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por condomínio ou tipo..."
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
            <p className="text-muted-foreground">Carregando processos...</p>
          </CardContent>
        </Card>
      ) : filteredProcessos.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhum processo encontrado</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredProcessos.map((processo: any) => (
            <Card key={processo.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{processo.condominio?.nome}</CardTitle>
                    <CardDescription className="mt-1">
                      {processo.tipoProcesso}
                    </CardDescription>
                  </div>
                  <span className={`inline-block px-2 py-1 text-xs rounded ${getEstadoColor(processo.estado)}`}>
                    {processo.estado?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {processo.entidade && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Entidade:</strong> {processo.entidade}
                  </p>
                )}
                {processo.dataAbertura && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Data de Abertura:</strong> {new Date(processo.dataAbertura).toLocaleDateString('pt-PT')}
                  </p>
                )}
                {processo.valor && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Valor:</strong> €{parseFloat(processo.valor).toFixed(2)}
                  </p>
                )}
                {processo.descricao && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    <strong>Descrição:</strong> {processo.descricao}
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
