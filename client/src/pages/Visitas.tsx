import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Calendar, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Visitas() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: visitas, isLoading } = trpc.visitas.listar.useQuery();

  const filteredVisitas = visitas?.filter((v: any) =>
    v.condominio?.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.motivo?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Visitas</h1>
          <p className="text-muted-foreground mt-2">Registo de visitas ao condomínio</p>
        </div>
        <Button><Calendar className="h-4 w-4 mr-2" />Nova Visita</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Pesquisar por condomínio ou motivo..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1" />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground">Carregando visitas...</p></CardContent></Card>
      ) : filteredVisitas.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="text-muted-foreground text-center">Nenhuma visita registada</p></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {filteredVisitas.map((visita: any) => (
            <Card key={visita.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{visita.condominio?.nome}</CardTitle>
                    <CardDescription>{visita.motivo}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {visita.dataVisita && <p className="text-sm text-muted-foreground"><strong>Data:</strong> {new Date(visita.dataVisita).toLocaleDateString('pt-PT')}</p>}
                {visita.responsavel && <p className="text-sm text-muted-foreground"><strong>Responsável:</strong> {visita.responsavel}</p>}
                {visita.observacoes && <p className="text-sm text-muted-foreground"><strong>Observações:</strong> {visita.observacoes}</p>}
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
