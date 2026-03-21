// ============================================
// PROCEDIMENTOS PARA MODO MANUAL PURO (SEM IA)
// ============================================
// Copie estas funções para substituir as versões com LLM no routers.ts

// 1. importacao.analisarTexto - Registo neutro sem IA
export const analisarTextoManual = `
analisarTexto: protectedProcedure
  .input(z.object({
    texto: z.string().min(10, "O texto deve ter pelo menos 10 caracteres"),
    condominioId: z.number().optional(),
  }))
  .mutation(async ({ ctx, input }) => {
    try {
      // MODO MANUAL: Extração determinística simples, sem IA
      const linhas = input.texto.trim().split("\\n").filter(l => l.trim());
      const primeiraLinha = linhas[0] || "Comunicação importada manualmente";
      const resumo = input.texto.substring(0, 500);

      const analise = {
        assunto: primeiraLinha.substring(0, 100),
        remetente: "",
        destinatario: "",
        tipo: "email_recebido",
        urgencia: "media",
        categoria: "outro",
        resumo: resumo,
        acoes_sugeridas: [],
        palavras_chave: [],
      };

      return { success: true, analise };
    } catch (error: any) {
      console.error("[Importação] Erro na estruturação:", error);
      return { success: false, error: error.message };
    }
  }),
`;

// 2. importacao.analisarFicheiro - Metadados neutros sem IA
export const analisarFicheiroManual = `
analisarFicheiro: protectedProcedure
  .input(z.object({
    fileName: z.string(),
    fileUrl: z.string(),
    mimeType: z.string(),
    condominioId: z.number().optional(),
  }))
  .mutation(async ({ ctx, input }) => {
    try {
      // MODO MANUAL: Apenas guardar metadados, sem análise IA
      const analise = {
        assunto: input.fileName,
        remetente: "",
        destinatario: "",
        tipo: "nota_interna",
        urgencia: "media",
        categoria: "outro",
        resumo: "Ficheiro carregado manualmente",
        acoes_sugeridas: [],
        palavras_chave: [],
      };

      return { success: true, analise };
    } catch (error: any) {
      console.error("[Importação] Erro no processamento de ficheiro:", error);
      return { success: false, error: error.message };
    }
  }),
`;

// 3. ia.analisarComunicacao - Desativado
export const analisarComunicacaoDesativado = `
analisarComunicacao: protectedProcedure
  .input(z.object({
    assunto: z.string(),
    corpo: z.string(),
  }))
  .mutation(async ({ input }) => {
    return {
      success: false,
      error: "Análise automática desativada. A análise deve ser realizada externamente.",
    };
  }),
`;

// 4. ia.gerarPropostasDecisao - Desativado
export const gerarPropostasDesativado = `
gerarPropostasDecisao: protectedProcedure
  .input(z.object({
    ocorrenciaDescricao: z.string(),
    historico: z.string().optional(),
  }))
  .mutation(async ({ input }) => {
    return {
      success: false,
      error: "Geração automática de propostas desativada. Use registarPropostaManual.",
    };
  }),
`;

// 5. NOVO: propostasDecisao.registarManual
export const registarPropostaManual = `
registarManual: protectedProcedure
  .input(z.object({
    titulo: z.string().min(1),
    proposta: z.string().min(1),
    raciocinio: z.string().optional(),
    risco: z.enum(["baixo", "medio", "alto"]).optional(),
    ocorrenciaId: z.number(),
    condominioId: z.number().optional(),
  }))
  .mutation(async ({ ctx, input }) => {
    const result = await createPropostaDecisao({
      userId: ctx.user.id,
      ocorrenciaId: input.ocorrenciaId,
      condominioId: input.condominioId,
      titulo: input.titulo,
      proposta: input.proposta,
      raciocinio: input.raciocinio,
      risco: input.risco || "medio",
    });

    await createHistoricoAcao({
      userId: ctx.user.id,
      acao: "proposta_manual_registada",
      descricao: \`Proposta manual registada: \${input.titulo}\`,
      tipoEntidade: "proposta_decisao",
      dadosDepois: input,
    });

    return result;
  }),
`;

// 6. editorComunicacoes.sugerirRedacao - Desativado
export const sugerirRedacaoDesativado = `
sugerirRedacao: protectedProcedure
  .input(z.object({
    assunto: z.string(),
    tipo: z.string(),
  }))
  .mutation(async ({ input }) => {
    return {
      success: false,
      error: "Sugestão automática desativada. A redação deve ser preparada externamente.",
    };
  }),
`;

// 7. cruzamento.analisar - Matching determinístico simples (sem IA)
export const cruzamentoAnalisarManual = `
analisar: protectedProcedure
  .input(z.object({
    comunicacaoId: z.number(),
  }))
  .mutation(async ({ ctx, input }) => {
    try {
      const comunicacao = await getComunicacaoById(input.comunicacaoId, ctx.user.id);
      if (!comunicacao) {
        return { success: false, error: "Comunicação não encontrada" };
      }

      const condominios = await getCondominiosByUserId(ctx.user.id);
      
      // Matching determinístico simples
      let condominioMatch = null;
      
      // 1. Procurar nome do condomínio no assunto
      for (const condo of condominios) {
        if (condo.nome && comunicacao.assunto?.toLowerCase().includes(condo.nome.toLowerCase())) {
          condominioMatch = condo;
          break;
        }
      }
      
      // 2. Se não encontrou, procurar na morada
      if (!condominioMatch && comunicacao.corpo) {
        for (const condo of condominios) {
          if (condo.endereco && comunicacao.corpo.toLowerCase().includes(condo.endereco.toLowerCase())) {
            condominioMatch = condo;
            break;
          }
        }
      }

      if (condominioMatch) {
        // Associar manualmente
        await updateComunicacao(input.comunicacaoId, {
          condominioId: condominioMatch.id,
        });

        await createHistoricoAcao({
          userId: ctx.user.id,
          acao: "associacao_manual_condominio",
          descricao: \`Comunicação associada ao condomínio: \${condominioMatch.nome}\`,
          tipoEntidade: "comunicacao",
          dadosDepois: { condominioId: condominioMatch.id },
        });

        return {
          success: true,
          condominioId: condominioMatch.id,
          condominioNome: condominioMatch.nome,
          metodo: "matching_determinístico",
        };
      } else {
        return {
          success: false,
          error: "Nenhuma correspondência clara encontrada. Associação manual necessária.",
          pendente: true,
        };
      }
    } catch (error: any) {
      console.error("[Cruzamento] Erro:", error);
      return { success: false, error: error.message };
    }
  }),
`;

// 8. assistente.chat - Desativado
export const assistenteChatDesativado = `
chat: protectedProcedure
  .input(z.object({
    mensagem: z.string(),
  }))
  .mutation(async ({ input }) => {
    return {
      success: false,
      error: "Assistente interno desativado. A análise deve ser realizada externamente.",
    };
  }),
`;
