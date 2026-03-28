import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DollarSign, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Faturacao() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: faturas, isLoading } = trpc.faturacao.listar.useQuery();

  const filteredFaturas = faturas?.filter((f: any) =>
    f.condominio?.nome.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Faturação</h1>
          <p className="text-muted-foreground mt-2">Gestão de faturas</p>
        </div>
        <Button><DollarSign className="h-4 w-4 mr-2" />Nova Fatura</Button>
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
      ) : filteredFaturas.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground text-center">Nenhuma fatura encontrada</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {filteredFaturas.map((fatura: any) => (
            <Card key={fatura.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{fatura.condominio?.nome}</CardTitle>
                <CardDescription>Fatura #{fatura.numeroFatura}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {fatura.valor && <p className="text-sm text-muted-foreground"><strong>Valor:</strong> €{parseFloat(fatura.valor).toFixed(2)}</p>}
                {fatura.dataFatura && <p className="text-sm text-muted-foreground"><strong>Data:</strong> {new Date(fatura.dataFatura).toLocaleDateString('pt-PT')}</p>}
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
