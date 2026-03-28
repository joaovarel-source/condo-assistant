import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Key, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Chaves() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: chaves, isLoading } = trpc.chaves.listar.useQuery();

  const filteredChaves = chaves?.filter((c: any) =>
    c.descricao?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "disponivel": return "bg-green-100 text-green-800";
      case "emprestada": return "bg-yellow-100 text-yellow-800";
      case "perdida": return "bg-red-100 text-red-800";
      case "danificada": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Chaves</h1>
          <p className="text-muted-foreground mt-2">Gestão de chaves</p>
        </div>
        <Button><Key className="h-4 w-4 mr-2" />Nova Chave</Button>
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
      ) : filteredChaves.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground text-center">Nenhuma chave encontrada</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {filteredChaves.map((chave: any) => (
            <Card key={chave.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{chave.descricao}</CardTitle>
                    <CardDescription>{chave.localizacao}</CardDescription>
                  </div>
                  <span className={`inline-block px-2 py-1 text-xs rounded ${getEstadoColor(chave.estado)}`}>
                    {chave.estado?.toUpperCase()}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {chave.responsavel && <p className="text-sm text-muted-foreground"><strong>Responsável:</strong> {chave.responsavel}</p>}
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
