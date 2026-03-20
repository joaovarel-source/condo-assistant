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
- [ ] Create procedure to analyze patterns in ocorrências
- [ ] Implement LLM-based decision suggestion engine
- [ ] Build UI for viewing proposals
- [ ] Add "Accept", "Reject", "Edit" options for proposals
- [ ] Store decision history and reasoning

## Phase 6: Communication Editor
- [ ] Create communication template system
- [ ] Build email draft editor
- [ ] Implement LLM-based writing suggestions
- [ ] Add template selection and customization
- [ ] Create preview before sending
- [ ] Implement draft saving and history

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
