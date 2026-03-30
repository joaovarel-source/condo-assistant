import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function PropostasDecisao() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Propostas de Decisão</h1>
        <p className="text-muted-foreground mt-2">
          Revise e valide as propostas de ação para aprovação
        </p>
      </div>

      {/* Empty State */}
      <Card>
        <CardContent className="pt-12 pb-12 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhuma proposta disponível</h3>
          <p className="text-muted-foreground mb-6">
            As propostas de decisão serão criadas manualmente com base em análise de comunicações e ocorrências.
          </p>
          <Button variant="outline" disabled>
            Criar Proposta Manual
          </Button>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Fluxo de Propostas</CardTitle>
          <CardDescription>Como funcionam as propostas de decisão</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <p className="font-medium mb-2">Processo Manual:</p>
            <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
              <li>Análise de comunicações e ocorrências recebidas</li>
              <li>Identificação de ações recomendadas</li>
              <li>Definição de prioridade e prazo</li>
              <li>Documentação de contexto, riscos e próximos passos</li>
              <li>Submissão para revisão e decisão</li>
            </ol>
          </div>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Todas as propostas requerem validação manual. Você mantém sempre o controlo total das decisões.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
