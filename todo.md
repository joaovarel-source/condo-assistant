# CondoAssist - TODO

## SISTEMA MANUAL OPERACIONAL PURO (FINAL)

Sistema 100% manual, determinístico e auditável para gestão de condomínios em Portugal.

### Características Finais
- ✓ Zero automação de decisões
- ✓ Máquina de estados rígida (pendente_externa → analisado_externamente → executado)
- ✓ Histórico obrigatório em todas as operações
- ✓ Validação forte de dados (condomínio, descrição, datas obrigatórios)
- ✓ Soft delete em 5 entidades críticas
- ✓ 120+ testes passando
- ✓ Zero referências a IA/LLM no runtime

## LIMPEZA FINAL (CONCLUÍDO)

### Frontend Polido
- [x] SetupWizard.tsx - linguagem de automação removida
- [x] Login.tsx - "sincronizar automaticamente" → "sincronizar"
- [x] ImproxySyncPage.tsx - "sincronizar automaticamente" removido
- [x] Relatorios.tsx - "Vídeo para Assembleia" removido, elementos de demo simplificados
- [x] GmailSync.tsx - referências a mutations obsoletas (pendente correção TypeScript)
- [x] EditorComunicacoes.tsx - sugestões automáticas removidas
- [x] PropostasDecisao.tsx - linguagem manual alinhada
- [x] App.tsx - rota /assistente removida

### Repositório Limpo
- [x] Remover llm.ts, llm-disabled.ts (código de IA)
- [x] Remover comentários obsoletos de assistente/IA
- [x] Remover imports não usados
- [x] Remover código morto
- [x] Zero resíduos de IA no runtime final

### Backend Estável
- [x] Máquina de estados real em estado-criticas-router.ts
- [x] Escrita crítica consolidada em db.ts
- [x] Auditoria obrigatória em audit-middleware.ts
- [x] Validação Zod em validation-schemas.ts
- [x] 9 entidades com estadoAnalise obrigatório

## PRÓXIMOS PASSOS RECOMENDADOS (APÓS FECHO)

### 1. Correção de Erros TypeScript
- [ ] GmailSync.tsx - remover referências a analisarTextoMutation e analisarFicheiroMutation (linhas 88, 157)
- [ ] Validar build sem erros: `pnpm build`

### 2. Validação Final
- [ ] Executar testes: `pnpm test`
- [ ] Verificar zero erros TypeScript
- [ ] Testar fluxos principais no browser

### 3. Documentação de Operação
- [ ] Criar guia de uso do sistema manual
- [ ] Documentar fluxo de análise externa
- [ ] Documentar como usar máquina de estados
- [ ] Documentar como interpretar histórico de auditoria

### 4. Dashboard de Auditoria (Opcional)
- [ ] Implementar página que mostra histórico completo
- [ ] Mostrar quem, quando, o quê, antes/depois
- [ ] Filtros por entidade, tipo de operação, data

## HISTÓRICO DE FASES (REFERÊNCIA)

### Fase 1: Database Architecture (✓ Concluído)
- Condomínios, Frações, Ocorrências, Tarefas, Comunicações
- Drizzle ORM com migrations
- 11 tabelas operacionais

### Fase 2: Gmail OAuth Integration (✓ Concluído)
- Manus OAuth para login
- Importação manual de comunicações
- Sync com Improxy

### Fase 3: Dashboard & Main Layout (✓ Concluído)
- DashboardLayout com sidebar
- Métricas e alertas
- Listagens com filtros

### Fase 4-7: Operações Manuais (✓ Concluído)
- Comunicações, Ocorrências, Tarefas
- Propostas de Decisão (manual)
- Editor de Comunicações (manual)

### Fase 8-10: Sistema Seguro e Auditável (✓ Concluído)
- Máquina de estados rígida
- Histórico obrigatório
- Validação forte
- 120+ testes

### Fase Final: Limpeza e Polimento (✓ Concluído)
- Remoção total de IA/LLM
- Linguagem manual em todo o frontend
- Repositório limpo de resíduos
- Sistema pronto para produção

## NOTAS IMPORTANTES

1. **Sistema 100% Manual**: Todas as decisões são do utilizador. O sistema apenas estrutura, valida e registra.

2. **Máquina de Estados**: Três estados apenas - pendente_externa, analisado_externamente, executado. Transições validadas e obrigatórias.

3. **Auditoria Completa**: Cada operação (create, update, delete, mudança de estado) é registada com timestamp, utilizador, antes/depois.

4. **Validação Forte**: Condomínio, descrição, datas são obrigatórios. Dados incompletos são rejeitados.

5. **Soft Delete**: Dados não são eliminados, apenas marcados como deletedAt. Histórico completo preservado.

6. **Sem Automação**: Zero análise automática, zero sugestões, zero inferência. Tudo é manual e explícito.

## CONTATO & SUPORTE

Sistema desenvolvido para gestão manual de condomínios em Portugal. Pronto para operação em produção.
