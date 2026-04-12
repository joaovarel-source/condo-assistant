import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FileCheck, Search, Calendar } from "lucide-react";
import { useState } from "react";
import { AnexosPdf } from "@/components/AnexosPdf";
import { trpc } from "@/lib/trpc";

export default function Atas() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: atas, isLoading } = trpc.atas.listar.useQuery();

  const filteredAtas = searchTerm
    ? atas?.filter((a: any) =>
        (a.observacoes || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(a.condominioId).includes(searchTerm)
      ) || []
    : atas || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Atas</h1>
          <p className="text-muted-foreground mt-2">
            Gestão de atas de assembleias
          </p>
        </div>
        <Button>
          <FileCheck className="h-4 w-4 mr-2" />
          Nova Ata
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
            <p className="text-muted-foreground">Carregando atas...</p>
          </CardContent>
        </Card>
      ) : filteredAtas.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">Nenhuma ata encontrada</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredAtas.map((ata: any) => (
            <Card key={ata.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{ata.condominio?.nome}</CardTitle>
                    <CardDescription className="mt-1 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {ata.dataAta ? new Date(ata.dataAta).toLocaleDateString('pt-PT') : 'Data não definida'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {ata.numeroAta && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Número:</strong> {ata.numeroAta}
                  </p>
                )}
                {ata.conteudo && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    <strong>Conteúdo:</strong> {ata.conteudo}
                  </p>
                )}
                {ata.observacoes && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    <strong>Observações:</strong> {ata.observacoes}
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
                <AnexosPdf modulo="atas" registoId={ata.id} condominioId={ata.condominioId} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
