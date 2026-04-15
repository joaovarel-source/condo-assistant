import {
  date,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  decimal,
  json,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Condomínios (Properties)
 */
export const condominios = mysqlTable("condominios", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  nome: varchar("nome", { length: 255 }).notNull(),
  nif: varchar("nif", { length: 20 }),
  morada: text("morada"),
  endereco: text("endereco"),
  cidade: varchar("cidade", { length: 100 }),
  codigoPostal: varchar("codigoPostal", { length: 20 }),
  contactoPrincipal: varchar("contactoPrincipal", { length: 255 }),
  emailCondominio: varchar("emailCondominio", { length: 255 }),
  telefonePrincipal: varchar("telefonePrincipal", { length: 20 }),
  numeroFracoes: int("numeroFracoes"),
  zonas: int("zonas"),
  seguroColetivo: boolean("seguroColetivo").default(false),
  iban: varchar("iban", { length: 50 }),
  gestor: varchar("gestor", { length: 255 }),
  inicioExercicio: date("inicioExercicio"),
  fimExercicio: date("fimExercicio"),
  administracaoInterna: boolean("administracaoInterna").default(false),
  estado: mysqlEnum("estado", ["ativo", "inativo", "suspenso"]).default("ativo"),
  dataConstituicao: timestamp("dataConstituicao"),
  notas: text("notas"),
  ativo: boolean("ativo").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Condominio = typeof condominios.$inferSelect;
export type InsertCondominio = typeof condominios.$inferInsert;

/**
 * Frações (Units/Apartments)
 */
export const fracoes = mysqlTable("fracoes", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  numero: varchar("numero", { length: 50 }).notNull(),
  andar: varchar("andar", { length: 20 }),
  proprietario: varchar("proprietario", { length: 255 }),
  email: varchar("email", { length: 255 }),
  telefone: varchar("telefone", { length: 20 }),
  quotaParte: decimal("quotaParte", { precision: 10, scale: 2 }),
  notas: text("notas"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Fracao = typeof fracoes.$inferSelect;
export type InsertFracao = typeof fracoes.$inferInsert;

/**
 * Categorias de Comunicação
 */
export const categoriasComunicacao = mysqlTable("categoriasComunicacao", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
  descricao: text("descricao"),
  cor: varchar("cor", { length: 7 }),
  icone: varchar("icone", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CategoriaComunicacao = typeof categoriasComunicacao.$inferSelect;
export type InsertCategoriaComunicacao = typeof categoriasComunicacao.$inferInsert;

/**
 * Comunicações (Emails & Communications)
 */
export const comunicacoes = mysqlTable("comunicacoes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  condominioId: int("condominioId"),
  fracao: varchar("fracao", { length: 50 }),
  categoriaId: int("categoriaId"),
  assunto: varchar("assunto", { length: 500 }).notNull(),
  corpo: text("corpo"),
  remetente: varchar("remetente", { length: 255 }),
  destinatario: varchar("destinatario", { length: 255 }),
  tipo: mysqlEnum("tipo", ["email_recebido", "email_enviado", "nota_interna"]).default("email_recebido"),
  urgencia: mysqlEnum("urgencia", ["baixa", "media", "alta", "critica"]).default("media"),
  status: mysqlEnum("status", ["nao_lido", "lido", "respondido", "arquivado"]).default("nao_lido"),
  gmailId: varchar("gmailId", { length: 255 }),
  informacoesExtraidas: json("informacoesExtraidas"),
  dataRecepcao: timestamp("dataRecepcao"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Comunicacao = typeof comunicacoes.$inferSelect;
export type InsertComunicacao = typeof comunicacoes.$inferInsert;

/**
 * Ocorrências (Issues/Incidents)
 */
export const ocorrencias = mysqlTable("ocorrencias", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  condominioId: int("condominioId").notNull(),
  fracao: varchar("fracao", { length: 50 }),
  titulo: varchar("titulo", { length: 255 }).notNull(),
  descricao: text("descricao"),
  tipo: mysqlEnum("tipo", ["obra", "quota", "reclamacao", "fornecedor", "assembleia", "outro"]).default("outro"),
  urgencia: mysqlEnum("urgencia", ["baixa", "media", "alta", "critica"]).default("media"),
  status: mysqlEnum("status", ["aberta", "em_progresso", "resolvida", "cancelada"]).default("aberta"),
  dataAbertura: timestamp("dataAbertura").defaultNow(),
  dataResolucao: timestamp("dataResolucao"),
  responsavel: varchar("responsavel", { length: 255 }),
  comunicacaoRelacionada: int("comunicacaoRelacionada"),
  notas: text("notas"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  estadoExecucao: mysqlEnum("estadoExecucao", ["pendente", "em_curso", "finalizada"]).default("pendente"),
  prazoConclusao: timestamp("prazoConclusao"),
  dataConclusaoReal: timestamp("dataConclusaoReal"),
  observacoesExecucao: text("observacoesExecucao"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Ocorrencia = typeof ocorrencias.$inferSelect;
export type InsertOcorrencia = typeof ocorrencias.$inferInsert;

/**
 * Tarefas (Tasks)
 */
export const tarefas = mysqlTable("tarefas", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  condominioId: int("condominioId").notNull(),
  titulo: varchar("titulo", { length: 255 }).notNull(),
  descricao: text("descricao"),
  prioridade: mysqlEnum("prioridade", ["baixa", "media", "alta", "critica"]).default("media"),
  status: mysqlEnum("status", ["aberta", "em_progresso", "concluida", "cancelada"]).default("aberta"),
  dataVencimento: timestamp("dataVencimento"),
  dataAlerta: timestamp("dataAlerta"),
  ocorrenciaRelacionada: int("ocorrenciaRelacionada"),
  comunicacaoRelacionada: int("comunicacaoRelacionada"),
  notas: text("notas"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Tarefa = typeof tarefas.$inferSelect;
export type InsertTarefa = typeof tarefas.$inferInsert;

/**
 * Propostas de Decisão (Decision Proposals)
 */
export const propostasDecisao = mysqlTable("propostasDecisao", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  condominioId: int("condominioId").notNull(),
  ocorrenciaId: int("ocorrenciaId"),
  titulo: varchar("titulo", { length: 255 }).notNull(),
  descricao: text("descricao"),
  proposta: text("proposta").notNull(),
  raciocinio: text("raciocinio"),
  status: mysqlEnum("status", ["pendente", "aceite", "rejeitada", "editada"]).default("pendente"),
  dataGeracao: timestamp("dataGeracao").defaultNow(),
  dataAccao: timestamp("dataAccao"),
  notas: text("notas"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PropostaDecisao = typeof propostasDecisao.$inferSelect;
export type InsertPropostaDecisao = typeof propostasDecisao.$inferInsert;

/**
 * Templates de Comunicação (Communication Templates)
 */
export const templatesComunicacao = mysqlTable("templatesComunicacao", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  nome: varchar("nome", { length: 255 }).notNull(),
  descricao: text("descricao"),
  categoria: varchar("categoria", { length: 100 }),
  conteudo: text("conteudo").notNull(),
  variaveisDisponiveis: json("variaveisDisponiveis"),
  ativo: boolean("ativo").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TemplateComunicacao = typeof templatesComunicacao.$inferSelect;
export type InsertTemplateComunicacao = typeof templatesComunicacao.$inferInsert;

/**
 * Notificações (Notifications)
 */
export const notificacoes = mysqlTable("notificacoes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  titulo: varchar("titulo", { length: 255 }).notNull(),
  mensagem: text("mensagem"),
  tipo: mysqlEnum("tipo", ["info", "aviso", "erro", "sucesso"]).default("info"),
  lido: boolean("lido").default(false),
  arquivado: boolean("arquivado").default(false),
  condominioId: int("condominioId"),
  ocorrenciaId: int("ocorrenciaId"),
  comunicacaoId: int("comunicacaoId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notificacao = typeof notificacoes.$inferSelect;
export type InsertNotificacao = typeof notificacoes.$inferInsert;

/**
 * Histórico de Ações (Action History/Audit Log)
 */
export const historicoAcoes = mysqlTable("historicoAcoes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  acao: varchar("acao", { length: 255 }).notNull(),
  descricao: text("descricao"),
  tipoEntidade: varchar("tipoEntidade", { length: 50 }),
  idEntidade: int("idEntidade"),
  dadosAntes: json("dadosAntes"),
  dadosDepois: json("dadosDepois"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HistoricoAcao = typeof historicoAcoes.$inferSelect;
export type InsertHistoricoAcao = typeof historicoAcoes.$inferInsert;

/**
 * OAuth Tokens (para armazenar tokens de acesso a serviços externos)
 */
export const oauthTokens = mysqlTable("oauthTokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  provider: varchar("provider", { length: 50 }).notNull(), // 'gmail', 'improxy', etc
  accessToken: text("accessToken").notNull(),
  refreshToken: text("refreshToken"),
  expiresAt: timestamp("expiresAt"),
  scope: text("scope"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OAuthToken = typeof oauthTokens.$inferSelect;
export type InsertOAuthToken = typeof oauthTokens.$inferInsert;

/**
 * Configurações do Utilizador (User Settings)
 * Armazena credenciais encriptadas e preferências de sincronização
 */
export const userSettings = mysqlTable("userSettings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  settingKey: varchar("settingKey", { length: 100 }).notNull(),
  settingValue: text("settingValue"),
  encrypted: boolean("encrypted").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserSetting = typeof userSettings.$inferSelect;
export type InsertUserSetting = typeof userSettings.$inferInsert;

/**
 * Registo de Sincronizações (Sync Log)
 * Rastreia todas as sincronizações realizadas
 */
export const syncLog = mysqlTable("syncLog", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  provider: varchar("provider", { length: 50 }).notNull(), // 'gmail', 'improxy'
  status: mysqlEnum("status", ["success", "error", "partial"]).default("success"),
  totalItems: int("totalItems").default(0),
  newItems: int("newItems").default(0),
  updatedItems: int("updatedItems").default(0),
  errorMessage: text("errorMessage"),
  details: json("details"),
  duration: int("duration"), // milliseconds
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SyncLogEntry = typeof syncLog.$inferSelect;
export type InsertSyncLogEntry = typeof syncLog.$inferInsert;

/**
 * Dados do Improxy (cached data from Improxy API)
 * Armazena dados sincronizados do Improxy para acesso rápido
 */
export const improxyCondominios = mysqlTable("improxyCondominios", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  improxyId: int("improxyId").notNull(),
  code: varchar("code", { length: 50 }),
  name: varchar("name", { length: 500 }).notNull(),
  vatNumber: varchar("vatNumber", { length: 50 }),
  address: text("address"),
  zipCode: varchar("zipCode", { length: 20 }),
  city: varchar("city", { length: 100 }),
  isPremium: boolean("isPremium").default(false),
  managers: json("managers"),
  rawData: json("rawData"),
  localCondominioId: int("localCondominioId"), // link to condominios table
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ImproxyCondominio = typeof improxyCondominios.$inferSelect;
export type InsertImproxyCondominio = typeof improxyCondominios.$inferInsert;

/**
 * Ocorrências do Improxy (cached occurrences from Improxy API)
 */
export const improxyOcorrencias = mysqlTable("improxyOcorrencias", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  improxyId: int("improxyId").notNull(),
  improxyCondominioId: int("improxyCondominioId"),
  subject: varchar("subject", { length: 500 }),
  description: text("description"),
  typeDescription: varchar("typeDescription", { length: 255 }),
  startDate: timestamp("startDate"),
  closeDate: timestamp("closeDate"),
  reportedBy: json("reportedBy"),
  rawData: json("rawData"),
  localOcorrenciaId: int("localOcorrenciaId"), // link to ocorrencias table
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ImproxyOcorrencia = typeof improxyOcorrencias.$inferSelect;
export type InsertImproxyOcorrencia = typeof improxyOcorrencias.$inferInsert;


// ============================================
// FASE 1: MÓDULOS PRINCIPAIS DE GESTÃO
// ============================================

/**
 * Assembleias - Reuniões de condomínio
 */
export const assembleias = mysqlTable("assembleias", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  dataAssembleia: timestamp("dataAssembleia").notNull(),
  hora: varchar("hora", { length: 10 }),
  local: varchar("local", { length: 255 }),
  tipoReuniao: varchar("tipoReuniao", { length: 100 }),
  ordemTrabalhos: text("ordemTrabalhos"),
  observacoes: text("observacoes"),
  estado: mysqlEnum("estado", ["agendada", "realizada", "cancelada"]).default("agendada"),
  diasAteAssembleia: int("diasAteAssembleia"),
  dataEntregaAta: timestamp("dataEntregaAta"),
  diasAteEntregaAta: int("diasAteEntregaAta"),
  envioConvocatoria: varchar("envioConvocatoria", { length: 50 }),
  envioCartas: varchar("envioCartas", { length: 50 }),
  linksAcesso: text("linksAcesso"),
  atasEnviadasEmail: boolean("atasEnviadasEmail").default(false),
  atasEnviadasCarta: boolean("atasEnviadasCarta").default(false),
  notas: text("notas"),
  presidiu: varchar("presidiu", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Assembleia = typeof assembleias.$inferSelect;
export type InsertAssembleia = typeof assembleias.$inferInsert;

/**
 * Atas - Registos de assembleias e assinaturas
 */
export const atas = mysqlTable("atas", {
  id: int("id").autoincrement().primaryKey(),
  assembleiaId: int("assembleiaId"),
  condominioId: int("condominioId").notNull(),
  dataAta: timestamp("dataAta"),
  estadoAta: mysqlEnum("estadoAta", ["rascunho", "enviada", "assinada", "concluida"]).default("rascunho"),
  dataEnvio: timestamp("dataEnvio"),
  dataAssinatura: timestamp("dataAssinatura"),
  observacoes: text("observacoes"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  deletedAt: timestamp("deletedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  dataAssembleia: date("dataAssembleia"),
  tipo: mysqlEnum("tipo", ["ordinaria", "extraordinaria"]),
});

export type Ata = typeof atas.$inferSelect;
export type InsertAta = typeof atas.$inferInsert;

/**
 * Inspeções - Inspeções técnicas (elevadores, gás, etc.)
 */
export const inspecoes = mysqlTable("inspecoes", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  categoria: varchar("categoria", { length: 100 }).notNull(),
  entidadeResponsavel: varchar("entidadeResponsavel", { length: 255 }),
  dataInspecao: timestamp("dataInspecao"),
  dataProxima: timestamp("dataProxima"),
  validade: varchar("validade", { length: 50 }),
  resultado: varchar("resultado", { length: 100 }),
  observacoes: text("observacoes"),
  estado: mysqlEnum("estado", ["pendente", "concluida", "com_problemas"]).default("pendente"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).notNull().default("pendente_externa"),
  deletedAt: timestamp("deletedAt"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
  entidadeEmpresa: varchar("entidadeEmpresa", { length: 255 }),
  tecnico: varchar("tecnico", { length: 255 }),
  dataUltimaInspecao: date("dataUltimaInspecao"),
  dataProximaInspecao: date("dataProximaInspecao"),
  diasAteProximaInspecao: int("diasAteProximaInspecao"),
  referenciaRelatorio: varchar("referenciaRelatorio", { length: 255 }),
  numeroCertificado: varchar("numeroCertificado", { length: 100 }),
  obrigatoria: boolean("obrigatoria").default(false),
});

export type Inspecao = typeof inspecoes.$inferSelect;
export type InsertInspecao = typeof inspecoes.$inferInsert;

/**
 * Obras - Intervenções maiores
 */
export const obras = mysqlTable("obras", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  descricaoObra: text("descricaoObra").notNull(),
  localOcorrencia: varchar("localOcorrencia", { length: 255 }),
  estado: mysqlEnum("estado", ["proposta", "aprovada", "em_execucao", "concluida", "cancelada"]).default("proposta"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  deletedAt: timestamp("deletedAt"),
  valorOrcamento: decimal("valorOrcamento", { precision: 10, scale: 2 }),
  empresas: varchar("empresas", { length: 255 }),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
  dataPedidoOrcamentos: timestamp("dataPedidoOrcamentos"),
  numeroOrcamento: varchar("numeroOrcamento", { length: 100 }),
  dataOrcamentos: timestamp("dataOrcamentos"),
  enviadoCondominosData: timestamp("enviadoCondominosData"),
  assembleiaSN: boolean("assembleiaSN").default(false),
  dataComunicacao: timestamp("dataComunicacao"),
  temEngenheiroCivil: boolean("temEngenheiroCivil").default(false),
  dataAprovacaoOrcamento: timestamp("dataAprovacaoOrcamento"),
  dataInicioObra: timestamp("dataInicioObra"),
  horario: varchar("horario", { length: 100 }),
  tipoComunicacao: varchar("tipoComunicacao", { length: 100 }),
  dataTermino: timestamp("dataTermino"),
  dataPagamento: timestamp("dataPagamento"),
  obs: text("obs"),
});

export type Obra = typeof obras.$inferSelect;
export type InsertObra = typeof obras.$inferInsert;

/**
 * Faturação - Faturas e documentos financeiros
 */
export const faturacao = mysqlTable("faturacao", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  banco: varchar("banco", { length: 255 }),
  codigoEmpresa: varchar("codigoEmpresa", { length: 100 }),
  codigoUtilizador: varchar("codigoUtilizador", { length: 100 }),
  password: text("password"),
  token: text("token"),
  fornecedores: text("fornecedores"),
  contactosAdministracao: text("contactosAdministracao"),
  saldoData: text("saldoData"),
  observacoes: text("observacoes"),
  fornecedor: varchar("fornecedor", { length: 255 }),
  descricao: text("descricao"),
  dataDocumento: timestamp("dataDocumento"),
  valor: decimal("valor", { precision: 10, scale: 2 }),
  estadoPagamento: mysqlEnum("estadoPagamento", ["pendente", "pago", "cancelado"]).default("pendente"),
  referencia: varchar("referencia", { length: 100 }),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  deletedAt: timestamp("deletedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Faturacao = typeof faturacao.$inferSelect;
export type InsertFaturacao = typeof faturacao.$inferInsert;

/**
 * Contratos e Avenças - Contratos com fornecedores
 */
export const contratosAvenças = mysqlTable("contratos_avenças", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  fornecedor: varchar("fornecedor", { length: 255 }).notNull(),
  tipoServico: varchar("tipoServico", { length: 255 }),
  valor: decimal("valor", { precision: 10, scale: 2 }),
  periodicidade: varchar("periodicidade", { length: 100 }),
  dataInicio: timestamp("dataInicio"),
  dataFim: timestamp("dataFim"),
  renovacao: varchar("renovacao", { length: 100 }),
  observacoes: text("observacoes"),
  estado: mysqlEnum("estado", ["ativo", "inativo", "cancelado"]).default("ativo"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ContratoAvença = typeof contratosAvenças.$inferSelect;
export type InsertContratoAvença = typeof contratosAvenças.$inferInsert;

/**
 * Sinistros - Sinistros e seguros
 */
export const sinistros = mysqlTable("sinistros", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  
  // Identificação base
  localizacao: text("localizacao"),
  numeroProcessoSeguradora: varchar("numeroProcessoSeguradora", { length: 100 }),
  dataParticipacao: date("dataParticipacao"),
  numeroProcessoPerito: varchar("numeroProcessoPerito", { length: 100 }),
  agendamentoPeritagem: date("agendamentoPeritagem"),
  
  // Gestão documental / envio
  elementos: text("elementos"),
  diaPedido: date("diaPedido"),
  diaEnvio: date("diaEnvio"),
  elementosEnviados: text("elementosEnviados"),
  email: varchar("email", { length: 255 }),
  hora: varchar("hora", { length: 10 }),
  
  // Campos legados (manter compatibilidade)
  dataSinistro: timestamp("dataSinistro"),
  tipoSinistro: varchar("tipoSinistro", { length: 255 }),
  descricao: text("descricao"),
  seguradora: varchar("seguradora", { length: 255 }),
  numeroProcesso: varchar("numeroProcesso", { length: 100 }),
  estado: mysqlEnum("estado", ["aberto", "em_analise", "resolvido", "fechado"]).default("aberto"),
  observacoes: text("observacoes"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  deletedAt: timestamp("deletedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Sinistro = typeof sinistros.$inferSelect;
export type InsertSinistro = typeof sinistros.$inferInsert;

/**
 * Reembolsos de Sinistros
 */
export const sinistrosReembolsos = mysqlTable("sinistros_reembolsos", {
  id: int("id").autoincrement().primaryKey(),
  sinistroId: int("sinistroId"),
  condominioId: int("condominioId").notNull(),
  dataReembolso: timestamp("dataReembolso"),
  valor: decimal("valor", { precision: 10, scale: 2 }),
  estado: mysqlEnum("estado", ["pendente", "recebido", "cancelado"]).default("pendente"),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SinistroReembolso = typeof sinistrosReembolsos.$inferSelect;
export type InsertSinistroReembolso = typeof sinistrosReembolsos.$inferInsert;

/**
 * Judicial - Processos judiciais
 */
export const judicial = mysqlTable("judicial", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  tipoProcesso: varchar("tipoProcesso", { length: 255 }),
  entidade: varchar("entidade", { length: 255 }),
  descricao: text("descricao"),
  dataAbertura: timestamp("dataAbertura"),
  estado: mysqlEnum("estado", ["aberto", "em_curso", "resolvido", "fechado"]).default("aberto"),
  valor: decimal("valor", { precision: 10, scale: 2 }),
  observacoes: text("observacoes"),
  estadoAnalise: mysqlEnum("estadoAnalise", ["pendente_externa", "analisado_externamente", "executado"]).default("pendente_externa").notNull(),
  deletedAt: timestamp("deletedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Judicial = typeof judicial.$inferSelect;
export type InsertJudicial = typeof judicial.$inferInsert;


/**
 * Chaves - Gestão de chaves do condomínio
 */
export const chaves = mysqlTable("chaves", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  descricao: varchar("descricao", { length: 255 }).notNull(),
  localizacao: varchar("localizacao", { length: 255 }),
  responsavel: varchar("responsavel", { length: 255 }),
  estado: mysqlEnum("estado", ["disponivel", "emprestada", "perdida", "danificada"]).default("disponivel"),
  dataEntrada: timestamp("dataEntrada").defaultNow(),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Chave = typeof chaves.$inferSelect;
export type InsertChave = typeof chaves.$inferInsert;

/**
 * Visitas - Registo de visitas ao condomínio
 */
export const visitas = mysqlTable("visitas", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  visitante: varchar("visitante", { length: 255 }).notNull(),
  motivo: varchar("motivo", { length: 255 }),
  dataVisita: timestamp("dataVisita").notNull(),
  horaEntrada: varchar("horaEntrada", { length: 10 }),
  horaSaida: varchar("horaSaida", { length: 10 }),
  responsavel: varchar("responsavel", { length: 255 }),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Visita = typeof visitas.$inferSelect;
export type InsertVisita = typeof visitas.$inferInsert;


/**
 * Extintores / Equipamentos
 */
export const extintores = mysqlTable("extintores", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  validaAte: date("validaAte").notNull(),
  diasAteProximaInspecao: int("diasAteProximaInspecao"),
  tipo: varchar("tipo", { length: 255 }),
  empresa: varchar("empresa", { length: 255 }),
  contactos: text("contactos"),
  observacoes: text("observacoes"),
  tecnico: varchar("tecnico", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  deletedAt: timestamp("deletedAt"),
});

export type Extintor = typeof extintores.$inferSelect;
export type InsertExtintor = typeof extintores.$inferInsert;


/**
 * Quota Extra - Quotas extraordinárias por condomínio
 */
export const quotaExtra = mysqlTable("quota_extra", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  
  // Identificação base
  descricao: varchar("descricao", { length: 255 }).notNull(),
  motivo: text("motivo"),
  
  // Valores e periodicidade
  valorTotal: decimal("valorTotal", { precision: 12, scale: 2 }).notNull(),
  valorPorFracao: decimal("valorPorFracao", { precision: 12, scale: 2 }),
  numeroPrestacoes: int("numeroPrestacoes"),
  valorPrestacao: decimal("valorPrestacao", { precision: 12, scale: 2 }),
  dataInicio: date("dataInicio"),
  dataFim: date("dataFim"),
  
  // Aprovação e contexto
  dataAprovacao: date("dataAprovacao"),
  assembleiaId: int("assembleiaId"),
  
  // Estado
  estado: mysqlEnum("estado", ["ativa", "concluida", "suspensa", "anulada"]).default("ativa").notNull(),
  observacoes: text("observacoes"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type QuotaExtra = typeof quotaExtra.$inferSelect;
export type InsertQuotaExtra = typeof quotaExtra.$inferInsert;


/**
 * Fornecedores (Suppliers)
 */
export const fornecedores = mysqlTable("fornecedores", {
  id: varchar("id", { length: 36 }).primaryKey(),
  condominioId: int("condominioId").notNull(),
  categoria: varchar("categoria", { length: 150 }).notNull(),
  nome: varchar("nome", { length: 255 }).notNull(),
  telefone: varchar("telefone", { length: 50 }),
  email: varchar("email", { length: 255 }),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Fornecedor = typeof fornecedores.$inferSelect;
export type InsertFornecedor = typeof fornecedores.$inferInsert;


/**
 * Contratos / Avenças
 */
export const contratos = mysqlTable("contratos", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  temContrato: boolean("temContrato").default(false).notNull(),
  tipoServico: mysqlEnum("tipoServico", ["simples", "premium"]).default("simples").notNull(),
  tipoContrato: mysqlEnum("tipoContrato", ["elevadores","bombas_agua","contrato_greathouse","limpeza","eletricidade","manutencao_portoes","desinfestacao","jardinagem","seguros","outros"]),
  tempoRescisao: mysqlEnum("tempoRescisao", ["60_dias", "90_dias"]).default("60_dias").notNull(),
  ficheiroUrl: text("ficheiroUrl"),
  nomeFicheiro: varchar("nomeFicheiro", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Contrato = typeof contratos.$inferSelect;
export type InsertContrato = typeof contratos.$inferInsert;


export const chavesRegistos = mysqlTable("chaves_registos", {
  id: int("id").autoincrement().primaryKey(),
  condominioId: int("condominioId").notNull(),
  data: date("data"),
  levantou: varchar("levantou", { length: 255 }),
  entrega: varchar("entrega", { length: 255 }),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ChaveRegisto = typeof chavesRegistos.$inferSelect;
export type InsertChaveRegisto = typeof chavesRegistos.$inferInsert;


/**
 * Anexos PDF - Tabela centralizada para ficheiros PDF de todos os módulos
 */
export const anexosPdf = mysqlTable("anexos_pdf", {
  id: int("id").autoincrement().primaryKey(),
  modulo: varchar("modulo", { length: 50 }).notNull(),
  registoId: int("registoId").notNull(),
  condominioId: int("condominioId"),
  nomeFicheiro: varchar("nomeFicheiro", { length: 500 }).notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  url: text("url").notNull(),
  mimeType: varchar("mimeType", { length: 100 }).default("application/pdf"),
  tamanho: int("tamanho").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AnexoPdf = typeof anexosPdf.$inferSelect;
export type InsertAnexoPdf = typeof anexosPdf.$inferInsert;
