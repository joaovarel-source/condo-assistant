import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Wrench, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Obras() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: obras, isLoading } = trpc.obras.listar.useQuery();

  const filteredObras = obras?.filter((o: any) =>
    o.descricao?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Obras</h1>
          <p className="text-muted-foreground mt-2">Gestão de obras</p>
        </div>
        <Button><Wrench className="h-4 w-4 mr-2" />Nova Obra</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Pesquisar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1" />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground">Carregando...</p></CardContent></Card>
      ) : filteredObras.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground text-center">Nenhuma obra encontrada</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {filteredObras.map((obra: any) => (
            <Card key={obra.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{obra.condominio?.nome}</CardTitle>
                <CardDescription>{obra.descricao}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {obra.dataInicio && <p className="text-sm text-muted-foreground"><strong>Início:</strong> {new Date(obra.dataInicio).toLocaleDateString('pt-PT')}</p>}
                {obra.dataFim && <p className="text-sm text-muted-foreground"><strong>Fim:</strong> {new Date(obra.dataFim).toLocaleDateString('pt-PT')}</p>}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1">Ver</Button>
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
