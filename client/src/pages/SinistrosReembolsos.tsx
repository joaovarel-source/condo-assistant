import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DollarSign, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function SinistrosReembolsos() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: reembolsos, isLoading } = trpc.sinistrosReembolsos.listar.useQuery();

  const filteredReembolsos = reembolsos?.filter((r: any) =>
    r.condominio?.nome.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reembolsos de Sinistros</h1>
          <p className="text-muted-foreground mt-2">Gestão de reembolsos</p>
        </div>
        <Button><DollarSign className="h-4 w-4 mr-2" />Novo Reembolso</Button>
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
      ) : filteredReembolsos.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground text-center">Nenhum reembolso encontrado</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {filteredReembolsos.map((reembolso: any) => (
            <Card key={reembolso.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{reembolso.condominio?.nome}</CardTitle>
                <CardDescription>Reembolso de sinistro</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {reembolso.valor && <p className="text-sm text-muted-foreground"><strong>Valor:</strong> €{parseFloat(reembolso.valor).toFixed(2)}</p>}
                {reembolso.estado && <p className="text-sm text-muted-foreground"><strong>Estado:</strong> {reembolso.estado}</p>}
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
