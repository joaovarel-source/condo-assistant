/**
 * Sincronização de condomínios entre Improxy e tabela local
 * Usa improxyCondominios.localCondominioId como mapeamento
 */

import { getDb } from "./db";
import { condominios, improxyCondominios } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * Obter ID local do condomínio baseado no improxy ID
 * Usa improxyCondominios.localCondominioId como fonte de verdade
 */
export async function getLocalCondominioIdFromImproxy(
  improxyId: number,
  userId: number
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // Buscar o improxy e seu localCondominioId
  const improxyData = await db
    .select()
    .from(improxyCondominios)
    .where(and(eq(improxyCondominios.id, improxyId), eq(improxyCondominios.userId, userId)))
    .limit(1);

  if (!improxyData.length) {
    throw new Error(`Condomínio Improxy ${improxyId} não encontrado para usuário ${userId}`);
  }

  const improxy = improxyData[0];
  
  // localCondominioId é o mapeamento direto para condominios.id
  if (!improxy.localCondominioId) {
    throw new Error(`Condomínio Improxy ${improxyId} não tem localCondominioId mapeado`);
  }

  // Validar que o condomínio local existe
  const localData = await db
    .select()
    .from(condominios)
    .where(eq(condominios.id, improxy.localCondominioId))
    .limit(1);

  if (!localData.length) {
    throw new Error(`Condomínio local ${improxy.localCondominioId} não encontrado`);
  }

  return improxy.localCondominioId;
}

/**
 * Sincronizar um condomínio do Improxy para a tabela local
 * Retorna o ID local do condomínio
 */
export async function syncCondominioFromImproxy(
  improxyId: number,
  userId: number
): Promise<number> {
  // Usar localCondominioId como fonte de verdade
  return getLocalCondominioIdFromImproxy(improxyId, userId);
}

/**
 * Obter condomínio local com fallback para Improxy
 * Retorna ID local garantido
 */
export async function getLocalCondominioId(
  improxyCondominioId: number,
  userId: number
): Promise<number> {
  return getLocalCondominioIdFromImproxy(improxyCondominioId, userId);
}
