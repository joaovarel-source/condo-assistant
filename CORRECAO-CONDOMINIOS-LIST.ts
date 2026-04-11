// CORREÇÃO: Substituir a função condominios.list em routers.ts (linhas 133-146)
// Remover a função atual e substituir por esta:

list: protectedProcedure.query(async ({ ctx }) => {
  // Retornar condomínios locais sincronizados com Improxy
  // Garantir que cada improxy tem correspondência local
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const improxyData = await getImproxyCondominiosByUserId(ctx.user.id);
  const result = [];
  
  for (const improxy of improxyData) {
    try {
      // Sincronizar: criar local se não existir
      const localCondominioId = await syncCondominioFromImproxy(improxy.id, ctx.user.id);
      
      // Buscar dados locais
      const localData = await db
        .select()
        .from(condominios)
        .where(eq(condominios.id, localCondominioId))
        .limit(1);
      
      if (localData.length > 0) {
        result.push(localData[0]);
      }
    } catch (error) {
      console.error(`Erro ao sincronizar condomínio ${improxy.id}:`, error);
    }
  }
  
  return result;
}),
