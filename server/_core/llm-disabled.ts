/**
 * FASE 1: Mock desativado para invokeLLM
 * Substitui todas as chamadas LLM por retornos fixos
 * Mantém a interface compatível com o código existente
 */

export async function invokeLLM(params: any): Promise<any> {
  // Simular delay mínimo para parecer uma chamada real
  await new Promise(resolve => setTimeout(resolve, 100));

  // Retornar resposta genérica que funciona com JSON schema
  return {
    choices: [
      {
        message: {
          content: JSON.stringify({
            // Resposta genérica que funciona para a maioria dos casos
            assunto: "[Análise externa obrigatória]",
            remetente: "[Não identificado automaticamente]",
            destinatario: "[Não identificado automaticamente]",
            tipo: "email_recebido",
            urgencia: "media",
            categoria: "outro",
            resumo: "Análise externa obrigatória. O utilizador deve revisar e preencher manualmente.",
            acoes_sugeridas: [],
            palavras_chave: [],
            // Para gerarPropostasDecisao
            propostas: [],
            // Para sugerirRedacao
            corpo: "[O utilizador deve redigir manualmente]",
            tom: "profissional",
            // Para cruzamento
            condominioId: 0,
            confianca: "baixa",
            razao: "Análise automática desativada",
          }),
        },
      },
    ],
  };
}

export async function transcribeAudio(params: any): Promise<any> {
  return {
    text: "[Transcrição desativada]",
    language: "pt",
    segments: [],
  };
}

export async function generateImage(params: any): Promise<any> {
  return {
    url: "https://via.placeholder.com/512x512?text=Image+Generation+Disabled",
  };
}
