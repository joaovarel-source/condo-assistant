// FASE 1: Desativar LLM - Retornos fixos para todas as 7 chamadas
// Este ficheiro contém as 7 funções com LLM desativado
// Será usado para substituir as funções em routers.ts

export const disabledLLMProcedures = {
  // 1. importacao.analisarTexto
  analisarTexto: {
    description: "Desativado em FASE 1",
    returns: {
      success: true,
      analise: {
        assunto: "[Análise externa obrigatória]",
        remetente: "[Não identificado automaticamente]",
        destinatario: "[Não identificado automaticamente]",
        tipo: "email_recebido",
        urgencia: "media",
        categoria: "outro",
        resumo: "Análise externa obrigatória. O utilizador deve revisar e preencher manualmente.",
        acoes_sugeridas: [],
        palavras_chave: [],
      },
    },
  },

  // 2. importacao.analisarFicheiro
  analisarFicheiro: {
    description: "Desativado em FASE 1",
    returns: {
      success: true,
      analise: {
        assunto: "[Análise externa obrigatória]",
        remetente: "[Não identificado automaticamente]",
        destinatario: "[Não identificado automaticamente]",
        tipo: "email_recebido",
        urgencia: "media",
        categoria: "outro",
        resumo: "Análise externa obrigatória. O utilizador deve revisar e preencher manualmente.",
        acoes_sugeridas: [],
        palavras_chave: [],
      },
    },
  },

  // 3. comunicacoes.analisarComunicacao
  analisarComunicacao: {
    description: "Desativado em FASE 1",
    returns: {
      categoria: "outro",
      urgencia: "media",
      resumo: "Análise externa obrigatória. O utilizador deve revisar e preencher manualmente.",
      acoes_sugeridas: [],
      palavras_chave: [],
    },
  },

  // 4. comunicacoes.gerarPropostasDecisao
  gerarPropostasDecisao: {
    description: "Desativado em FASE 1",
    returns: {
      propostas: [],
    },
  },

  // 5. comunicacoes.sugerirRedacao
  sugerirRedacao: {
    description: "Desativado em FASE 1",
    returns: (tom: string) => ({
      assunto: "[Redação manual obrigatória]",
      corpo: "[O utilizador deve redigir manualmente]",
      tom: tom || "profissional",
    }),
  },

  // 6. assistente.chat - Já está desativado no routers.ts
  chat: {
    description: "Já desativado",
    returns: {
      content: "Assistente interno desativado. A análise deve ser realizada externamente. O sistema funciona em modo manual puro sem automação de decisões.",
    },
  },

  // 7. cruzamento.analisar
  cruzamento: {
    description: "Desativado em FASE 1",
    returns: {
      success: true,
      totalEmails: 0,
      unlinkedEmails: 0,
      matched: 0,
      results: [],
      message: "Cruzamento automático desativado. Associe manualmente as comunicações aos condomínios.",
    },
  },
};
