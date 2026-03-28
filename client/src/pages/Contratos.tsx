import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Briefcase, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Contratos() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: contratos, isLoading } = trpc.contratos.listar.useQuery();

  const filteredContratos = contratos?.filter((c: any) =>
    c.condominio?.nome.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contratos / Avenças</h1>
          <p className="text-muted-foreground mt-2">Gestão de contratos</p>
        </div>
        <Button><Briefcase className="h-4 w-4 mr-2" />Novo Contrato</Button>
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
      ) : filteredContratos.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground text-center">Nenhum contrato encontrado</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {filteredContratos.map((contrato: any) => (
            <Card key={contrato.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{contrato.condominio?.nome}</CardTitle>
                <CardDescription>{contrato.descricao}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {contrato.dataInicio && <p className="text-sm text-muted-foreground"><strong>Início:</strong> {new Date(contrato.dataInicio).toLocaleDateString('pt-PT')}</p>}
                {contrato.dataFim && <p className="text-sm text-muted-foreground"><strong>Fim:</strong> {new Date(contrato.dataFim).toLocaleDateString('pt-PT')}</p>}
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
