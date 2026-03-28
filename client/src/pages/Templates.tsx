import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FileText, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Templates() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: templates, isLoading } = trpc.templates.list.useQuery();

  const filteredTemplates = templates?.filter((t: any) =>
    t.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.categoria?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Templates de Comunicação</h1>
          <p className="text-muted-foreground mt-2">Modelos de mensagens e comunicações</p>
        </div>
        <Button><FileText className="h-4 w-4 mr-2" />Novo Template</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Pesquisar por nome ou categoria..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1" />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground">Carregando templates...</p></CardContent></Card>
      ) : filteredTemplates.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground text-center">Nenhum template encontrado</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {filteredTemplates.map((template: any) => (
            <Card key={template.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{template.nome}</CardTitle>
                    <CardDescription>{template.categoria}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {template.descricao && <p className="text-sm text-muted-foreground">{template.descricao}</p>}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1">Visualizar</Button>
                  <Button variant="outline" size="sm" className="flex-1">Usar</Button>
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
