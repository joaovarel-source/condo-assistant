import { eq, and, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  condominios,
  comunicacoes,
  ocorrencias,
  tarefas,
  propostasDecisao,
  templatesComunicacao,
  notificacoes,
  historicoAcoes,
  categoriasComunicacao,
  fracoes,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================
// Condomínios queries
// ============================================

export async function getCondominiosByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(condominios).where(
    and(eq(condominios.userId, userId), eq(condominios.ativo, true))
  ).orderBy(asc(condominios.nome));
}

export async function getCondominioById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(condominios).where(
    and(eq(condominios.id, id), eq(condominios.userId, userId))
  ).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createCondominio(data: {
  userId: number;
  nome: string;
  endereco?: string;
  cidade?: string;
  codigoPostal?: string;
  contactoPrincipal?: string;
  emailCondominio?: string;
  telefonePrincipal?: string;
  numeroFracoes?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(condominios).values(data);
  return result;
}

// ============================================
// Comunicações queries
// ============================================

export async function getComunicacoesByUserId(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(comunicacoes)
    .where(eq(comunicacoes.userId, userId))
    .orderBy(desc(comunicacoes.dataRecepcao))
    .limit(limit)
    .offset(offset);
}

export async function getComunicacoesByCondominio(userId: number, condominioId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(comunicacoes)
    .where(and(
      eq(comunicacoes.userId, userId),
      eq(comunicacoes.condominioId, condominioId)
    ))
    .orderBy(desc(comunicacoes.dataRecepcao));
}

export async function createComunicacao(data: {
  userId: number;
  condominioId?: number;
  assunto: string;
  corpo?: string;
  remetente?: string;
  destinatario?: string;
  tipo?: 'email_recebido' | 'email_enviado' | 'nota_interna';
  urgencia?: 'baixa' | 'media' | 'alta' | 'critica';
  gmailId?: string;
  dataRecepcao?: Date;
  informacoesExtraidas?: any;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(comunicacoes).values(data);
  return result;
}

export async function updateComunicacao(id: number, userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.update(comunicacoes)
    .set(data)
    .where(and(eq(comunicacoes.id, id), eq(comunicacoes.userId, userId)));
  
  return result;
}

// ============================================
// Ocorrências queries
// ============================================

export async function getOcorrenciasByUserId(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(ocorrencias)
    .where(and(eq(ocorrencias.userId, userId), eq(ocorrencias.status, 'aberta')))
    .orderBy(desc(ocorrencias.urgencia), desc(ocorrencias.dataAbertura))
    .limit(limit)
    .offset(offset);
}

export async function getOcorrenciasByCondominio(userId: number, condominioId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(ocorrencias)
    .where(and(
      eq(ocorrencias.userId, userId),
      eq(ocorrencias.condominioId, condominioId)
    ))
    .orderBy(desc(ocorrencias.urgencia), desc(ocorrencias.dataAbertura));
}

export async function createOcorrencia(data: {
  userId: number;
  condominioId: number;
  titulo: string;
  descricao?: string;
  tipo?: 'obra' | 'quota' | 'reclamacao' | 'fornecedor' | 'assembleia' | 'outro';
  urgencia?: 'baixa' | 'media' | 'alta' | 'critica';
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(ocorrencias).values(data);
  return result;
}

// ============================================
// Tarefas queries
// ============================================

export async function getTarefasByUserId(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(tarefas)
    .where(and(eq(tarefas.userId, userId), eq(tarefas.status, 'aberta')))
    .orderBy(desc(tarefas.prioridade), asc(tarefas.dataVencimento))
    .limit(limit)
    .offset(offset);
}

export async function createTarefa(data: {
  userId: number;
  condominioId: number;
  titulo: string;
  descricao?: string;
  prioridade?: 'baixa' | 'media' | 'alta' | 'critica';
  dataVencimento?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(tarefas).values(data);
  return result;
}

// ============================================
// Propostas de Decisão queries
// ============================================

export async function getPropostasDecisaoByUserId(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(propostasDecisao)
    .where(and(eq(propostasDecisao.userId, userId), eq(propostasDecisao.status, 'pendente')))
    .orderBy(desc(propostasDecisao.dataGeracao))
    .limit(limit)
    .offset(offset);
}

export async function createPropostaDecisao(data: {
  userId: number;
  condominioId: number;
  ocorrenciaId?: number;
  titulo: string;
  proposta: string;
  raciocinio?: string;
  descricao?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(propostasDecisao).values(data);
  return result;
}

// ============================================
// Templates de Comunicação queries
// ============================================

export async function getTemplatesComunicacaoByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(templatesComunicacao)
    .where(and(eq(templatesComunicacao.userId, userId), eq(templatesComunicacao.ativo, true)))
    .orderBy(asc(templatesComunicacao.nome));
}

export async function createTemplateComunicacao(data: {
  userId: number;
  nome: string;
  conteudo: string;
  categoria?: string;
  descricao?: string;
  variaveisDisponiveis?: any;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(templatesComunicacao).values(data);
  return result;
}

// ============================================
// Notificações queries
// ============================================

export async function getNotificacoesByUserId(userId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(notificacoes)
    .where(and(eq(notificacoes.userId, userId), eq(notificacoes.arquivado, false)))
    .orderBy(desc(notificacoes.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function createNotificacao(data: {
  userId: number;
  titulo: string;
  mensagem?: string;
  tipo?: 'info' | 'aviso' | 'erro' | 'sucesso';
  condominioId?: number;
  ocorrenciaId?: number;
  comunicacaoId?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(notificacoes).values(data);
  return result;
}

// ============================================
// Histórico de Ações queries
// ============================================

export async function createHistoricoAcao(data: {
  userId: number;
  acao: string;
  descricao?: string;
  tipoEntidade?: string;
  idEntidade?: number;
  dadosAntes?: any;
  dadosDepois?: any;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(historicoAcoes).values(data);
  return result;
}

// ============================================
// Categorias de Comunicação queries
// ============================================

export async function getCategoriasComunicacao() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(categoriasComunicacao).orderBy(asc(categoriasComunicacao.nome));
}

export async function createCategoriaComunicacao(data: {
  nome: string;
  descricao?: string;
  cor?: string;
  icone?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(categoriasComunicacao).values(data);
  return result;
}

// ============================================
// User Settings queries (credenciais encriptadas)
// ============================================

import { userSettings, syncLog, improxyCondominios, improxyOcorrencias } from "../drizzle/schema";

export async function getUserSetting(userId: number, key: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(userSettings)
    .where(and(eq(userSettings.userId, userId), eq(userSettings.settingKey, key)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function setUserSetting(userId: number, key: string, value: string, encrypted = false) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserSetting(userId, key);
  if (existing) {
    await db.update(userSettings)
      .set({ settingValue: value, encrypted })
      .where(and(eq(userSettings.userId, userId), eq(userSettings.settingKey, key)));
  } else {
    await db.insert(userSettings).values({ userId, settingKey: key, settingValue: value, encrypted });
  }
}

export async function deleteUserSetting(userId: number, key: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(userSettings)
    .where(and(eq(userSettings.userId, userId), eq(userSettings.settingKey, key)));
}

// ============================================
// Sync Log queries
// ============================================

export async function createSyncLogEntry(data: {
  userId: number;
  provider: string;
  status?: 'success' | 'error' | 'partial';
  totalItems?: number;
  newItems?: number;
  updatedItems?: number;
  errorMessage?: string;
  details?: any;
  duration?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(syncLog).values(data);
}

export async function getSyncLogByUserId(userId: number, provider?: string, limit = 20) {
  const db = await getDb();
  if (!db) return [];

  if (provider) {
    return await db.select().from(syncLog)
      .where(and(eq(syncLog.userId, userId), eq(syncLog.provider, provider)))
      .orderBy(desc(syncLog.createdAt))
      .limit(limit);
  }
  return await db.select().from(syncLog)
    .where(eq(syncLog.userId, userId))
    .orderBy(desc(syncLog.createdAt))
    .limit(limit);
}

export async function getLastSync(userId: number, provider: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(syncLog)
    .where(and(eq(syncLog.userId, userId), eq(syncLog.provider, provider), eq(syncLog.status, 'success')))
    .orderBy(desc(syncLog.createdAt))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================
// Improxy Condominios (cached data)
// ============================================

export async function upsertImproxyCondominio(data: {
  userId: number;
  improxyId: number;
  code?: string;
  name: string;
  vatNumber?: string;
  address?: string;
  zipCode?: string;
  city?: string;
  isPremium?: boolean;
  managers?: any;
  rawData?: any;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(improxyCondominios)
    .where(and(eq(improxyCondominios.userId, data.userId), eq(improxyCondominios.improxyId, data.improxyId)))
    .limit(1);

  if (existing.length > 0) {
    await db.update(improxyCondominios)
      .set({
        code: data.code,
        name: data.name,
        vatNumber: data.vatNumber,
        address: data.address,
        zipCode: data.zipCode,
        city: data.city,
        isPremium: data.isPremium,
        managers: data.managers,
        rawData: data.rawData,
      })
      .where(and(eq(improxyCondominios.userId, data.userId), eq(improxyCondominios.improxyId, data.improxyId)));
    return existing[0].id;
  } else {
    const result = await db.insert(improxyCondominios).values(data);
    return result[0].insertId;
  }
}

export async function getImproxyCondominiosByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(improxyCondominios)
    .where(eq(improxyCondominios.userId, userId))
    .orderBy(asc(improxyCondominios.name));
}

// ============================================
// Improxy Ocorrencias (cached data)
// ============================================

export async function upsertImproxyOcorrencia(data: {
  userId: number;
  improxyId: number;
  improxyCondominioId?: number;
  subject?: string;
  description?: string;
  typeDescription?: string;
  startDate?: Date;
  closeDate?: Date;
  reportedBy?: any;
  rawData?: any;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(improxyOcorrencias)
    .where(and(eq(improxyOcorrencias.userId, data.userId), eq(improxyOcorrencias.improxyId, data.improxyId)))
    .limit(1);

  if (existing.length > 0) {
    await db.update(improxyOcorrencias)
      .set({
        improxyCondominioId: data.improxyCondominioId,
        subject: data.subject,
        description: data.description,
        typeDescription: data.typeDescription,
        startDate: data.startDate,
        closeDate: data.closeDate,
        reportedBy: data.reportedBy,
        rawData: data.rawData,
      })
      .where(and(eq(improxyOcorrencias.userId, data.userId), eq(improxyOcorrencias.improxyId, data.improxyId)));
    return existing[0].id;
  } else {
    const result = await db.insert(improxyOcorrencias).values(data);
    return result[0].insertId;
  }
}

export async function getImproxyOcorrenciasByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(improxyOcorrencias)
    .where(eq(improxyOcorrencias.userId, userId))
    .orderBy(desc(improxyOcorrencias.startDate));
}
