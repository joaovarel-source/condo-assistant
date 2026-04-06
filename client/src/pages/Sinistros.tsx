import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Search } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Sinistros() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: sinistros, isLoading } = trpc.sinistros.listar.useQuery();
  const { data: condominios } = trpc.condominios.list.useQuery();

  const filteredSinistros = sinistros?.filter((s: any) =>
    (s.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.localizacao?.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sinistros</h1>
          <p className="text-muted-foreground mt-2">Gestão de sinistros e seguros</p>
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
              placeholder="Pesquisar por localização ou descrição..."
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
                    <CardTitle className="text-lg">
                      {condominios?.find((c: any) => c.id === sinistro.condominioId)?.nome}
                    </CardTitle>
                    {sinistro.localizacao && (
                      <CardDescription className="mt-1">{sinistro.localizacao}</CardDescription>
                    )}
                  </div>
                  <span className="inline-block px-2 py-1 text-xs rounded bg-blue-100 text-blue-800">
                    {sinistro.estado || "aberto"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {sinistro.numeroProcessoSeguradora && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Processo Seguradora:</strong> {sinistro.numeroProcessoSeguradora}
                  </p>
                )}
                {sinistro.dataParticipacao && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Data Participação:</strong> {new Date(sinistro.dataParticipacao).toLocaleDateString('pt-PT')}
                  </p>
                )}
                {sinistro.numeroProcessoPerito && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Processo Perito:</strong> {sinistro.numeroProcessoPerito}
                  </p>
                )}
                {sinistro.agendamentoPeritagem && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Agendamento Peritagem:</strong> {new Date(sinistro.agendamentoPeritagem).toLocaleDateString('pt-PT')}
                  </p>
                )}
                {sinistro.diaEnvio && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Dia Envio:</strong> {new Date(sinistro.diaEnvio).toLocaleDateString('pt-PT')}
                  </p>
                )}
                {sinistro.email && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Email:</strong> {sinistro.email}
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
