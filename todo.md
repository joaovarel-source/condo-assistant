# CondoAssist - TODO

## ESPECIFICAÇÃO: Modo Manual Operacional Puro (EM IMPLEMENTAÇÃO)

O sistema passa a funcionar **exclusivamente em modo manual assistido**, sem qualquer automação de decisões.

### Fluxo Correto
1. Entrada de dados manual ou sincronizada
2. Estruturação e registo pelo sistema
3. Análise externa pelo utilizador (ChatGPT)
4. Inserção manual da decisão no sistema
5. Execução manual controlada
6. Registo histórico final

### Regras Gerais Obrigatórias
- [ ] Desativar toda a lógica de IA interna (invokeLLM, etc.)
- [ ] Nunca gerar automaticamente: urgência, categoria, propostas, redações, associações, resumos, recomendações
- [ ] Sempre que conteúdo é importado: estado = "por_analisar_externamente"
- [ ] Sempre que decisão é necessária: sistema organiza dados e aguarda input manual

### Backend - Desativar LLM (routers.ts)
- [ ] importacao.analisarTexto - remover IA, devolver registo neutro
  - assunto: primeira linha ou "Comunicação importada manualmente"
  - remetente: vazio
  - destinatario: vazio
  - tipo: "email_recebido"
  - urgencia: "media"
  - categoria: "outro"
  - resumo: primeiros 500 caracteres
  - acoes_sugeridas: lista vazia
  - palavras_chave: lista vazia
  - estado: "por_analisar_externamente"
- [ ] importacao.analisarFicheiro - remover IA, guardar metadados neutros
  - assunto = nome do ficheiro
  - tipo = "nota_interna"
  - urgencia = "media"
  - categoria = "outro"
  - resumo = "Ficheiro carregado manualmente"
  - estado = "por_analisar_externamente"
- [ ] propostasDecisao - remover geração automática
  - Criar rota: registarPropostaManual (titulo, proposta, raciocinio, risco, ocorrenciaId, condominioId)
  - Rota antiga devolver erro: "Geração automática de propostas desativada. Use registo manual."
- [ ] editorComunicacoes.sugerirRedacao - desativar
  - Devolver: "Sugestão automática desativada. A redação deve ser preparada externamente."
- [ ] assistente.chat - desativar
  - Devolver: "Assistente interno desativado. A análise deve ser realizada externamente."
- [ ] cruzamento.analisar - remover IA, usar matching determinístico
  - Procurar: nome do condomínio, morada, identificador, remetente conhecido
  - Se não houver match: marcar como pendente de associação manual
- [ ] improxy-router-v3.ts - remover análise interpretativa
  - Devolver apenas: contagens, tipos, timestamp, logs
  - Nunca: recomendações, ações sugeridas, prioridades automáticas, resumos com IA

### Frontend - Remover Promessas de IA
- [ ] Substituir linguagem:
  - "Analisar com IA" → "Preparar para análise externa"
  - "Gerar propostas" → "Registar proposta manual"
  - "Sugestão automática" → "Inserir texto preparado externamente"
  - "Assistente inteligente" → "Organização operacional"
  - "Recomendações automáticas" → "Aguardando análise externa"
  - "Classificação inteligente" → "Associação manual"
  - "Resposta automática" → "Registo manual"

- [ ] GmailSync.tsx - revisar e atualizar linguagem
- [ ] ImproxySyncPage.tsx - remover insights automáticos
- [ ] PropostasDecisao.tsx
  - Remover: "Gerar proposta", "Analisar ocorrência", "Recomendar ação"
  - Adicionar: "Nova proposta manual", "Colar proposta externa", "Registar raciocínio", "Atualizar estado"
- [ ] EditorComunicacoes.tsx
  - Remover: "Sugerir redação", "Gerar texto automático"
  - Manter: editor livre, guardar rascunho, colar texto externo, editar manualmente
- [ ] SetupWizard.tsx
  - Reposicionar como: ferramenta de organização, centralização, apoio à execução manual
  - Nunca: motor autónomo de decisão
- [ ] SyncDashboard.tsx
  - Mostrar: estado, contagens, logs, itens pendentes
  - Nunca: insights automáticos, prioridades, recomendações, alertas inteligentes
- [ ] Comunicacoes.tsx - revisar linguagem

### Base de Dados - Reinterpretação
- [ ] propostasDecisao
  - Passar a significar: "proposta registada manualmente pelo utilizador"
  - Adicionar campo: origem = "manual" | "automatica" (default: "manual")
- [ ] comunicacoes
  - urgencia e categoria: campos operacionais editáveis manualmente (não verdade calculada)
- [ ] historicoAcoes - normalizar ações:
  - importacao_manual
  - analise_externa_realizada
  - proposta_manual_registada
  - redacao_externa_colada
  - associacao_manual_condominio
  - execucao_manual_concluida
- [ ] Adicionar campo estadoAnalise em comunicacoes e ocorrências:
  - pendente_externa
  - analisado_externamente
  - executado

### Comportamentos Proibidos
- [ ] Inventar urgência
- [ ] Sugerir decisões
- [ ] Redigir respostas finais sem instrução
- [ ] Classificar com IA
- [ ] Resumir interpretativamente com IA
- [ ] Inferir associações complexas
- [ ] Agir como assistente conversacional autónomo

### Prioridade de Implementação
1. [ ] Desativar todas as chamadas a LLM no backend
2. [ ] Substituir essas rotas por versões neutras ou manuais
3. [ ] Remover promessas de IA automática no frontend
4. [ ] Criar fluxo de registo manual para propostas e comunicações
5. [ ] Adicionar estado de análise externa
6. [ ] Rever histórico para refletir o novo processo manual

---

## Histórico de Checkpoints
- d663edf9: Reconfiguração inicial para modo operacional manual (Entrada de Dados + Histórico)
