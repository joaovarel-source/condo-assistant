import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { AIChatBox, Message } from "@/components/AIChatBox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, Building2, MessageSquare, AlertCircle, CheckSquare } from "lucide-react";

export default function Assistente() {
  const [messages, setMessages] = useState<Message[]>([]);

  const { data: stats } = trpc.exportar.dashboardStats.useQuery();

  const chatMutation = trpc.assistente.chat.useMutation({
    onSuccess: (response) => {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: response.content,
      }]);
    },
    onError: (error) => {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: `Erro: ${error.message}. Por favor tente novamente.`,
      }]);
    },
  });

  const handleSend = (content: string) => {
    const newMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(newMessages);
    chatMutation.mutate({ messages: newMessages });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Bot className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Assistente IA</h1>
          <p className="text-muted-foreground text-sm">
            Pergunte qualquer coisa sobre os seus condominios
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-500" />
              <span className="text-xs text-muted-foreground">Condominios</span>
            </div>
            <p className="text-lg font-semibold mt-1">{stats.totals.comunicacoes > 0 ? stats.totals.comunicacoes : 0}</p>
          </Card>
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-orange-500" />
              <span className="text-xs text-muted-foreground">Ocorrencias Abertas</span>
            </div>
            <p className="text-lg font-semibold mt-1">{stats.totals.ocorrenciasAbertas}</p>
          </Card>
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-green-500" />
              <span className="text-xs text-muted-foreground">Nao Lidas</span>
            </div>
            <p className="text-lg font-semibold mt-1">{stats.totals.comunicacoesNaoLidas}</p>
          </Card>
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-purple-500" />
              <span className="text-xs text-muted-foreground">Tarefas Pendentes</span>
            </div>
            <p className="text-lg font-semibold mt-1">{stats.totals.tarefasPendentes}</p>
          </Card>
        </div>
      )}

      {/* Chat Box */}
      <AIChatBox
        messages={messages}
        onSendMessage={handleSend}
        isLoading={chatMutation.isPending}
        placeholder="Pergunte sobre os seus condominios..."
        height="calc(100vh - 340px)"
        emptyStateMessage="Ola! Sou o assistente CondoAssist. Pergunte-me qualquer coisa sobre os seus condominios."
        suggestedPrompts={[
          "Qual e o estado geral dos meus condominios?",
          "Quais sao as ocorrencias mais urgentes?",
          "Resume as comunicacoes recentes",
          "Sugere prioridades para esta semana",
          "Redige um aviso para os condominios sobre manutencao",
          "Que legislacao se aplica a obras em partes comuns?",
        ]}
      />
    </div>
  );
}
