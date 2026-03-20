import {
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
  endereco: text("endereco"),
  cidade: varchar("cidade", { length: 100 }),
  codigoPostal: varchar("codigoPostal", { length: 20 }),
  contactoPrincipal: varchar("contactoPrincipal", { length: 255 }),
  emailCondominio: varchar("emailCondominio", { length: 255 }),
  telefonePrincipal: varchar("telefonePrincipal", { length: 20 }),
  numeroFracoes: int("numeroFracoes"),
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
