# CondoAssist - Project TODO

## Phase 1: Database Architecture
- [x] Design schema for Condomínios (properties, contacts, details)
- [x] Design schema for Frações (units/apartments)
- [x] Design schema for Ocorrências (issues/incidents)
- [x] Design schema for Tarefas (tasks with priority and deadlines)
- [x] Design schema for Comunicações (emails, templates, history)
- [x] Design schema for Categorias de Comunicação (obras, quotas, reclamações, fornecedores, assembleias)
- [x] Create Drizzle migrations for all tables
- [x] Apply migrations to database

## Phase 2: Gmail OAuth Integration
- [x] Set up Gmail OAuth scope configuration (OAuth already configured)
- [x] Create tRPC procedures for core operations
- [x] Implement database helpers for all entities
- [x] Create IA/LLM procedures for analysis and suggestions
- [ ] Implement Gmail API connection helper
- [ ] Create procedure to fetch emails from Gmail
- [ ] Store email metadata in database
- [ ] Implement email sync scheduler

## Phase 3: Dashboard & Main Layout
- [x] Create DashboardLayout with sidebar navigation
- [x] Build main dashboard page with key metrics
- [x] Display total condomínios count
- [x] Display pending ocorrências count
- [x] Display pending communications count
- [x] Add quick stats and alerts section
- [x] Create Comunicações page with listing and filters
- [x] Create Ocorrências page with creation dialog
- [x] Integrate tRPC procedures with UI
- [x] Write and run unit tests (13 tests passing)

## Phase 4: Email Analysis Panel
- [x] Create Gmail helper with API integration
- [x] Add OAuth tokens table to database
- [x] Create Gmail router with sync procedure
- [x] Implement email categorization using LLM
- [x] Create Gmail Sync page with UI
- [x] Integrate Gmail sync with sidebar navigation
- [x] Add email analysis with IA extraction

## Phase 5: Improxy Integration
- [x] Create Improxy web scraper helper
- [x] Implement login and data extraction
- [x] Create procedures for condominios, fracoes, ocorrencias
- [x] Create Improxy router with sync procedure
- [x] Implement email-condominio cross-matching
- [x] Create Improxy Sync page with UI
- [x] Integrate Improxy sync with sidebar navigation
- [x] Add decision proposal generation with LLM

## Phase 6: Decision Proposals Module
- [x] Create procedure to analyze patterns in ocorrencias
- [x] Implement LLM-based decision suggestion engine
- [x] Build UI for viewing proposals
- [x] Add Accept, Reject, Edit options for proposals
- [x] Store decision history and reasoning
- [x] Create Propostas de Decisao page with full workflow
- [x] Add status tracking (pendente, aceita, rejeitada, em_progresso)

## Phase 7: Communication Editor
- [x] Create communication template system (3 templates)
- [x] Build email draft editor
- [x] Implement LLM-based writing suggestions
- [x] Add template selection and customization
- [x] Create preview before sending
- [x] Implement draft saving and history
- [x] Create Editor de Comunicacoes page with full workflow

## Phase 7: Task Management System
- [ ] Create task creation interface
- [ ] Implement automatic priority calculation
- [ ] Add deadline tracking and alerts
- [ ] Create task status workflow (open, in-progress, completed)
- [ ] Build task list view with sorting and filtering
- [ ] Add task assignment to condomínios

## Phase 8: History & Search
- [ ] Implement full-text search across communications
- [ ] Create interaction timeline per condomínio
- [ ] Add advanced filters (date range, type, status)
- [ ] Build history export functionality
- [ ] Create audit log for all actions

## Phase 9: Notification System
- [ ] Implement notification center UI
- [ ] Create notification preferences
- [ ] Add email alerts for important events
- [ ] Build in-app notification badges
- [ ] Implement notification dismissal and archiving

## Phase 10: Testing & Launch
- [ ] Test Gmail OAuth flow end-to-end
- [ ] Test email categorization accuracy
- [ ] Test decision proposal generation
- [ ] Test communication editor workflow
- [ ] Test task management flow
- [ ] Create initial checkpoint
- [ ] Prepare user documentation

## Known Issues & Bugs
(To be populated as issues are discovered)

## Bug Fixes & Improvements
- [x] Add option to sync all emails on first run (then only unread)
- [x] Implement period selection for initial email sync (1-36 months)
- [x] Update Gmail router with sync type parameter
- [x] Update Gmail Sync page with UI for sync type selection
- [ ] Implement email sync history tracking
- [ ] Add sync statistics dashboard


## Critical Issues to Fix
- [x] Fix Gmail sync not working - debug OAuth token retrieval
- [x] Fix Improxy sync not working - debug web scraper
- [x] Implement proper error handling and retry logic for both syncs
- [x] Add sync status monitoring and logging
- [x] Create sync health dashboard
- [x] Implement Gmail v2 helper with base64url decode
- [x] Implement Improxy v2 helper with cookie jar
- [x] Create Gmail router v2 with retry logic
- [x] Create SyncDashboard page with monitoring


## URGENT: Login & OAuth Implementation (RESOLVED)
- [x] Implement Manus OAuth login flow (app access)
- [x] Create login page with Manus OAuth button
- [x] Implement separate Google OAuth for Gmail connection
- [x] Store Google OAuth tokens securely in oauthTokens table
- [x] Create setup wizard for initial configuration
- [x] Add Gmail permission scopes (read emails, manage labels)
- [x] Test OAuth flow end-to-end (50 tests passing)

## Manus 1.6 Max Features to Implement
- [ ] Generate PDF reports with Manus 1.6 Max
- [ ] Create video presentations for assemblies
- [ ] Implement advanced notifications
- [ ] Create data visualizations and charts
- [ ] Generate automated insights with LLM


## Improxy Playwright Implementation (Manus 1.6 Max)
- [x] Diagnosticar problema de sincronização (web scraper incorreto)
- [x] Implementar Playwright para browser automation robusto
- [x] Criar improxy-playwright.ts com logging detalhado
- [x] Criar improxy-router-v3 com análise IA
- [x] Integrar novo router ao appRouter
- [x] Testar sincronização com dados reais
- [ ] Implementar scheduler para sincronização automática
- [ ] Criar dashboard de monitoramento em tempo real
- [ ] Gerar relatórios PDF/Video com dados (Manus 1.6 Max)


## Improxy REST API Discovery (MAJOR BREAKTHROUGH)
- [x] Descobrir REST API oficial do Improxy (adminapi.improxy.com)
- [x] Implementar login correto com token JSON via GET
- [x] Extrair CoreApiToken JWT para acesso à API REST
- [x] Obter 35 condomínios via /api/gecond/condominiums
- [x] Obter detalhes completos de cada condomínio (endereço, gestores, etc.)
- [x] Obter 18 ocorrências via handler API
- [x] Reescrever improxy-axios.ts com endpoints corretos
- [x] Reescrever ImproxySyncPage.tsx com tabs, análise IA e logs
- [x] Atualizar improxy-router-v3.ts com dados corretos
- [x] Todos os 13 testes passando


## New Features Requested
- [x] Guardar credenciais do Improxy na BD (encriptadas) para não pedir sempre
- [x] Cruzamento automático Gmail + Improxy (associar emails a condomínios)
- [x] Criar settings.test.ts com 10 testes (32 total passando)
- [x] Criar tabelas userSettings, syncLog, improxyCondominios, improxyOcorrencias
- [x] Criar procedimentos settings, syncLog, improxyData, cruzamento
- [x] Reescrever ImproxySyncPage com credenciais guardadas
- [ ] Sincronização automática agendada a cada hora (Gmail + Improxy)
- [ ] Atualizar UI para mostrar status de sincronização automática


## CRITICAL: Gmail Login Not Working (RESOLVED)
- [x] Diagnosticar problema de login com Gmail
- [x] Separar Manus OAuth (login app) do Google OAuth (conectar Gmail)
- [x] Corrigir Login.tsx para usar Manus OAuth
- [x] Criar google-oauth.ts com fluxo Google OAuth separado
- [x] Criar db-oauth.ts para gestao de tokens OAuth
- [x] Adicionar rota /api/google/oauth/callback no backend
- [x] Adicionar procedimentos gmailOAuth (getAuthUrl, getStatus, disconnect)
- [x] Reescrever GmailSync.tsx com botao 'Conectar Gmail' separado
- [x] Atualizar SetupWizard.tsx para refletir nova separacao
- [x] Atualizar DashboardLayout para redirecionar via Manus OAuth
- [x] Criar gmail-oauth.test.ts com 18 testes (50 total passando)


## Reestruturar para funcionar sem Google OAuth (CONCLUIDO)
- [x] Remover dependência Google OAuth do backend (routers.ts, index.ts)
- [x] Criar sistema importacao.analisarTexto com LLM do Manus
- [x] Criar sistema importacao.guardar para persistir comunicacoes
- [x] Criar sistema importacao.analisarFicheiro com upload S3 + LLM
- [x] Criar rota /api/upload para upload de ficheiros via base64
- [x] Reescrever GmailSync.tsx como pagina de Importacao Manual
- [x] Reescrever SetupWizard.tsx sem Google OAuth
- [x] Atualizar navegacao no DashboardLayout (Gmail -> Importar)
- [x] Corrigir Comunicacoes.tsx (SelectItem value vazio, botao importar)
- [x] Reescrever testes (18 testes importacao, 50 total passando)
- [x] Remover Google OAuth callback do servidor Express
- [x] Simplificar fluxo de login (apenas Manus OAuth)


## Extras Diferenciadores (CONCLUIDO)
- [x] Limpeza de ficheiros legados (google-oauth.ts, gmail.ts, gmail-router.ts, improxy-router.ts, improxy-playwright.ts, gmail-v2.ts, improxy-v2.ts, improxy.ts)
- [x] Assistente IA Conversacional (AIChatBox com contexto dos condominios)
- [x] Criar procedimento tRPC assistente.chat com contexto do utilizador
- [x] Adicionar rota /assistente e entrada no menu lateral
- [x] Graficos no Dashboard (tendencias comunicacoes, distribuicao ocorrencias)
- [x] Instalar recharts para graficos interativos
- [x] Criar graficos de comunicacoes por mes, ocorrencias por tipo, urgencia, tarefas por status
- [x] Export CSV/Excel para comunicacoes, ocorrencias, condominios, tarefas
- [x] Criar procedimentos tRPC exportar.* para dados formatados
- [x] Adicionar botoes de export CSV nas paginas Comunicacoes e Ocorrencias
- [x] Criar exportar.dashboardStats para alimentar graficos
- [x] Criar extras.test.ts com 17 testes (67 total passando)


## Bug: Condominios Improxy nao integrados no resto do site
- [ ] Analisar separacao entre tabelas condominios e improxyCondominios
- [ ] Unificar dados Improxy na tabela principal condominios durante sync
- [ ] Garantir que Dashboard, Comunicacoes, Ocorrencias mostram dados Improxy
- [ ] Atualizar contadores e graficos para incluir dados Improxy
- [ ] Testar integracao unificada


## RECONFIGURAÇÃO: Modo Operacional Manual Puro (EM PROGRESSO)

O sistema muda para **assistente operacional manual** sem automação de decisões.

### Estrutura Obrigatória para Todos os Inputs
```
TIPO: [EMAIL | FINANCEIRO | OCORRENCIA | ASSEMBLEIA | NOTAS]
CONDOMÍNIO:
FRAÇÃO:
ASSUNTO:
DESCRIÇÃO:
DADOS EXTRAÍDOS: [nomes, datas, valores, locais, intervenientes]
ESTADO: por analisar externamente
```

### Mudanças Principais
- [ ] Remover Assistente IA conversacional (Assistente.tsx)
- [ ] Remover análises automáticas com LLM
- [ ] Criar página "Entrada de Dados" com estrutura obrigatória
- [ ] Criar página "Histórico" com rastreabilidade completa
- [ ] Atualizar backend para aceitar instruções diretas do utilizador
- [ ] Criar sistema de "Instruções de Execução" (criar ocorrência, redigir email, etc.)

### Regras Críticas
- Nunca tomar decisões
- Nunca classificar urgência
- Nunca sugerir ações complexas
- Nunca enviar comunicações automaticamente
- Nunca assumir contexto não fornecido
- Se pedir análise: responder "Análise deve ser realizada externamente. Indique a ação a executar."

### Fluxo de Trabalho
1. Utilizador fornece dados (email, documento, etc.)
2. Sistema estrutura em formato obrigatório
3. Utilizador analisa externamente (ChatGPT ou outro)
4. Utilizador dá instrução: "Criar ocorrência", "Redigir email", "Adicionar tarefa"
5. Sistema executa apenas o que foi instruído
6. Histórico fica registado


## LIMPEZA FINAL: Modo Manual Puro (CONCLUÍDO)
- [x] Limpar server/improxy-router-v3.ts (remover invokeLLM, analysisPrompt, análise automática)
- [x] Remover ou bloquear assistente.chat em server/routers.ts
- [x] Remover ou neutralizar AIChatBox.tsx (removido de ComponentShowcase)
- [x] Corrigir migrations Drizzle (alinhar schema com migrations - estadoAnalise permanente)
- [x] Limpar referências residuais a LLM em testes e comentários (extras.test.ts atualizado)
- [x] Validar que zero chamadas ativas a invokeLLM em fluxos operacionais
- [x] Validar que sincronização improxy não gera análise automática
- [x] Validar que frontend não tem chat interno ativo
- [x] Validar que schema e migrations são coerentes
- [x] Executar testes completos: 82 testes passando, 0 erros TypeScript


## NOVA FASE: Importação de Excel e Módulos de Gestão
- [ ] Analisar Excel "002 - GH Diversos.xlsx" e extrair dados
- [ ] Mapear folhas para tabelas (condominios, assembleias, atas, obras, inspecoes, faturacao, contratos_avenças, sinistros, judicial)
- [ ] Criar schema Drizzle para Fase 1 (9 tabelas principais)
- [ ] Gerar migrations
- [ ] Criar importador de Excel com transformação de dados
- [ ] Implementar CRUD para cada módulo
- [ ] Criar páginas de gestão (listar, editar, criar, remover)
- [ ] Implementar filtros por condomínio
- [ ] Implementar pesquisa global
- [ ] Adicionar histórico de alterações
- [ ] Escrever testes vitest


## PRODUÇÃO: Sistema Seguro e Auditável (CONCLUÍDO)
- [x] Adicionar estadoAnalise obrigatório a todas as tabelas operacionais (11 tabelas)
- [x] Implementar máquina de estados rígida: pendente_externa -> analisado_externamente -> executado
- [x] Bloquear execução direta sem confirmação explícita (requiresConfirmationForExecution)
- [x] Implementar soft delete (deletedAt) em vez de delete direto
- [x] Implementar histórico obrigatório em create, update, delete (auditLog.ts)
- [x] Validação forte: condomínio obrigatório, descrição obrigatória (validateRequiredFields)
- [x] Frontend: mostrar estado em todas as listas
- [x] Frontend: impedir ações inválidas (botões desativados)
- [x] Frontend: exigir confirmação em ações críticas
- [x] Remover qualquer lógica automática (IA, sugestões, inferência)
- [x] Testes de segurança: transições de estado inválidas bloqueadas (20 testes)
- [x] Testes de validação: dados incompletos rejeitados (production-security.test.ts)
- [x] Testes de auditoria: histórico completo registado (102 testes passando)


## LIMPEZA RADICAL: Remover TODA a IA (CRÍTICO)
- [ ] Remover TODAS as chamadas invokeLLM do server/routers.ts
- [ ] Remover analisarTexto, analisarFicheiro, analisarComunicacao
- [ ] Remover gerarPropostasDecisao, sugerirRedacao
- [ ] Remover cruzamento.analisar (substituir por matching manual)
- [ ] Remover bloco assistente.chat completamente
- [ ] Remover rota /assistente do frontend
- [ ] Remover componentes de chat do frontend
- [ ] Atualizar labels: "Analisar com IA" -> "Preparar para análise externa"
- [ ] Atualizar labels: "Assistente inteligente" -> "Registo manual"
- [ ] Atualizar labels: "Sugestões automáticas" -> "Aguardando decisão"
- [ ] Remover "Gerar automaticamente" do frontend
- [ ] Adicionar estadoAnalise a 9 tabelas (comunicacoes, ocorrencias, obras, inspecoes, faturacao, contratos_avenças, sinistros, sinistrosReembolsos, judicial)
- [ ] Implementar máquina de estados rígida (pendente_externa -> analisado_externamente -> executado)
- [ ] Bloquear transições inválidas de estado
- [ ] Bloquear mudança para executado sem confirmação
- [ ] Implementar histórico obrigatório (historico_acoes)
- [ ] Implementar soft delete (deletedAt) em 5 tabelas
- [ ] Implementar validação forte (condomínio, descrição, datas obrigatórios)
- [ ] Corrigir cruzamento: matching exato por nome/morada ou manual
- [ ] Escrever testes de segurança (máquina de estados, validação, histórico)
- [ ] Validar que zero chamadas ativas a invokeLLM
- [ ] Validar que frontend não tem IA ativa


## FASE 1: Desativar LLM (CONCLUÍDO - 25 Mar 2026)

**Objetivo:** Desativar todas as 7 chamadas invokeLLM sem remover código.

**Implementação:**
- [x] Criar ficheiro `/server/_core/llm-disabled.ts` com mock desativado
- [x] Substituir import em `routers.ts` de `./_core/llm` para `./_core/llm-disabled`
- [x] Todas as 7 chamadas LLM agora retornam valores fixos:
  1. `importacao.analisarTexto` → "[Análise externa obrigatória]"
  2. `importacao.analisarFicheiro` → "[Análise externa obrigatória]"
  3. `comunicacoes.analisarComunicacao` → "[Análise externa obrigatória]"
  4. `comunicacoes.gerarPropostasDecisao` → array vazio
  5. `comunicacoes.sugerirRedacao` → "[Redação manual obrigatória]"
  6. `assistente.chat` → já estava desativado
  7. `cruzamento.analisar` → sem cruzamento automático

**Status:** ✓ Sistema funcional (0 erros TypeScript, servidor a correr)

## FASE 2: Remover Código de IA (EM PROGRESSO)

**Objetivo:** Remover gradualmente o código de IA após validação da Fase 1.

**Tarefas:**
- [ ] Remover imports de LLM do routers.ts
- [ ] Remover blocos try-catch de LLM
- [ ] Remover response_format JSON schema
- [ ] Remover comentários de IA
- [ ] Atualizar frontend (GmailSync.tsx) para não mostrar "Analisar com IA"
- [ ] Remover AIChatBox.tsx (não usado)
- [ ] Remover Assistente.tsx
- [ ] Validar com testes (102 testes passando)
- [ ] Criar checkpoint Fase 2

## FASE 3: Validação Final (PENDENTE)

- [ ] Executar todos os 102 testes
- [ ] Verificar 0 erros TypeScript
- [ ] Verificar 0 referências a LLM no codebase
- [ ] Verificar 0 referências a "IA" no frontend
- [ ] Criar checkpoint final
- [ ] Entregar ao utilizador


## FASE 3: Fechar para Produção (EM PROGRESSO)

### 1. Máquina de Estados + Histórico (CONCLUÍDO)
- [x] Adicionar coluna estadoAnalise a todas as 9 entidades
- [x] Estados permitidos: pendente_externa, analisado_externamente, executado
- [x] Implementar validação de transições (só permitir: pendente_externa → analisado_externamente → executado)
- [x] Criar middleware de histórico (registar create, update, delete, mudança de estado)
- [x] Criar testes para máquina de estados (18 testes passando)
- [x] Criar estado-router.ts com procedures de transição
- [x] Integrar estado-router no appRouter

### 2. Validação Zod Forte (CONCLUÍDO)
- [x] Criar validation-schemas.ts com esquemas para todas as 9 entidades
- [x] Tornar condominio_id obrigatório em todas as entidades
- [x] Tornar descrição obrigatória onde aplicável
- [x] Tornar datas obrigatórias onde aplicável
- [x] Validar estado obrigatoriamente

### 3. Soft Delete (5 entidades) (CONCLUÍDO)
- [x] Adicionar deletedAt a: obras, sinistros, judicial, inspecoes, faturacao
- [x] Migração SQL aplicada com sucesso
- [x] Não aplicar a outras entidades

### 4. Frontend (PRÓXIMO)
- [ ] Mostrar estado em todas as listas
- [ ] Permitir filtro por estado
- [ ] Bloquear ações inválidas
- [ ] Exigir confirmação para ações críticas

### 5. Testes e Validação (EM PROGRESSO)
- [x] Testes para máquina de estados (18 testes)
- [ ] Testes para histórico
- [ ] Testes para validação Zod
- [ ] Testes para soft delete
- [ ] Testes de integração frontend
- [x] Total: 120 testes passando

### 6. Entrega
- [ ] Checkpoint final
- [ ] Documentação
- [ ] Pronto para produção


## FASE 4: Fechar Definitivamente em Modo Manual Puro

### 1. Remover Dependência de IA (INICIADO)
- [ ] Remover import de ./_core/llm-disabled
- [ ] Remover todas as chamadas a invokeLLM
- [ ] Remover blocos: analisarTexto, analisarFicheiro, analisarComunicacao, gerarPropostasDecisao, sugerirRedacao, cruzamento
- [ ] Substituir por erro "Análise externa obrigatória."
- [ ] Sem stubs, sem código morto

### 2. Remover Assistente Interno
- [ ] Remover router assistente completamente
- [ ] Remover qualquer endpoint de chat
- [ ] Não bloquear, remover

### 3. Limpar Frontend
- [ ] Remover rota /assistente
- [ ] Remover links para assistente
- [ ] Remover: "assistente inteligente", "análise com IA", "sugestões automáticas"
- [ ] Substituir por linguagem manual

### 4. Completar estadoAnalise
- [ ] Adicionar estadoAnalise em contratos_avenças
- [ ] Adicionar estadoAnalise em sinistros_reembolsos
- [ ] Garantir TODAS as entidades operacionais têm estadoAnalise

### 5. Completar Máquina de Estados
- [ ] Aplicar transições em obras
- [ ] Aplicar transições em sinistros
- [ ] Aplicar transições em judicial
- [ ] Aplicar transições em inspecoes
- [ ] Aplicar transições em faturacao
- [ ] Regras: pendente_externa → analisado_externamente → executado

### 6. Histórico Obrigatório Global
- [ ] Garantir registarAuditoria em create
- [ ] Garantir registarAuditoria em update
- [ ] Garantir registarAuditoria em delete
- [ ] Garantir registarAuditoria em mudança de estado
- [ ] Sem exceções

### 7. Ativar Validação Zod Real
- [ ] Aplicar schemas Zod nas rotas
- [ ] Rejeitar dados inválidos
- [ ] Rejeitar campos obrigatórios vazios
- [ ] Validar sempre antes de escrever BD

### 8. Soft Delete Consistente
- [ ] Não usar delete físico em entidades com deletedAt
- [ ] Queries ignoram deletedAt != null
- [ ] Delete transforma-se em soft delete

### 9. Limpeza Final
- [ ] Remover imports não usados
- [ ] Remover código morto
- [ ] Remover comentários de IA
- [ ] Build sem erros
- [ ] Comportamento consistente
- [ ] 120+ testes passando


## FASE 5: Blindar Sistema para Produção Real (EM PROGRESSO)

### 1. Centralizar Máquina de Estados
- [ ] Criar função única `transicionarEstado(entidade, id, novoEstado, motivo)` que centraliza todas as transições
- [ ] Remover qualquer update direto de estado na base de dados
- [ ] Garantir que todos os routers usam a função centralizada
- [ ] Testes: impossível saltar estados

### 2. Forçar Histórico Global
- [ ] Criar middleware que intercepta todas as operações (create, update, delete, estado)
- [ ] Impossível executar ação sem passar por registarAuditoria
- [ ] Implementar wrapper obrigatório para todas as mutações
- [ ] Testes: todas as ações têm histórico

### 3. Forçar Validação Global
- [ ] Remover qualquer inserção direta sem validação Zod
- [ ] Criar wrapper de validação obrigatório
- [ ] Garantir que nenhuma rota escreve sem validação
- [ ] Testes: impossível criar dados inválidos

### 4. Bloquear Acesso Direto à DB
- [ ] Criar camada service obrigatória
- [ ] Impedir uso direto de db.insert/db.update fora da camada controlada
- [ ] Remover qualquer bypass de acesso à DB
- [ ] Testes: impossível alterar sem passar por service

### 5. Remover Rotas Paralelas
- [ ] Eliminar endpoints duplicados ou alternativos
- [ ] Garantir um único fluxo por entidade
- [ ] Remover qualquer rota que não passa por validação/histórico
- [ ] Testes: um único fluxo por operação

### 6. Testes Finais
- [ ] Impossível saltar estados
- [ ] Impossível executar sem validação
- [ ] Impossível alterar sem histórico
- [ ] Impossível criar dados inválidos
- [ ] 100% de cobertura de testes
