import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { condominios, improxyCondominios } from "../../drizzle/schema";
import { eq, isNull } from "drizzle-orm";

export const auditoriaRouter = router({
  estadoReal: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      // 1. Contar registos em condominios
      const condominiosAll = await db.select().from(condominios);
      const condominiosCount = condominiosAll.length;

      // 2. Contar registos em improxyCondominios
      const improxyAll = await db.select().from(improxyCondominios);
      const improxyCount = improxyAll.length;

      // 3. Contar registos em condominios com codigo preenchido
      const condominiosComCodigo = condominiosAll.filter(
        (c: any) => c.codigo && c.codigo.trim() !== ""
      ).length;

      // 4. Contar correspondências possíveis (codigo + userId)
      const correspondencias = condominiosAll.filter((c: any) => {
        return improxyAll.some(
          (i: any) => i.code === c.codigo && i.userId === c.userId
        );
      }).length;

      // 5. Registos em condominios SEM correspondência
      const orfaosCondominios = condominiosAll.filter((c: any) => {
        return !improxyAll.some(
          (i: any) => i.code === c.codigo && i.userId === c.userId
        );
      }).length;

      // 6. Registos em improxyCondominios SEM correspondência
      const orfaosImproxy = improxyAll.filter((i: any) => {
        return !condominiosAll.some(
          (c: any) => i.code === c.codigo && i.userId === c.userId
        );
      }).length;

      // 7. Verificar se condominios tem coluna improxyCondominioId
      const primeiroCondominio = condominiosAll[0];
      const temColuna = primeiroCondominio && "improxyCondominioId" in primeiroCondominio;

      // 8. Contar registos em condominios com improxyCondominioId preenchido
      let preenchidos = 0;
      if (temColuna) {
        preenchidos = condominiosAll.filter(
          (c: any) => c.improxyCondominioId !== null && c.improxyCondominioId !== undefined
        ).length;
      }

      // 9. Dados de exemplo
      const condominiosExemplo = condominiosAll.slice(0, 3);
      const improxyExemplo = improxyAll.slice(0, 3);

      // 10. Verificar se há conflitos (mesmo codigo em múltiplos registos)
      const codigosMap = new Map();
      condominiosAll.forEach((c: any) => {
        if (c.codigo) {
          if (!codigosMap.has(c.codigo)) {
            codigosMap.set(c.codigo, []);
          }
          codigosMap.get(c.codigo).push(c);
        }
      });

      const conflitos = Array.from(codigosMap.entries())
        .filter(([_, items]) => items.length > 1)
        .map(([codigo, items]) => ({ codigo, count: items.length, items }));

      return {
        timestamp: new Date().toISOString(),
        "1_registos_em_condominios": condominiosCount,
        "2_registos_em_improxyCondominios": improxyCount,
        "3_condominios_com_codigo": condominiosComCodigo,
        "4_correspondencias_possiveis": correspondencias,
        "5_orfaos_em_condominios": orfaosCondominios,
        "6_orfaos_em_improxy": orfaosImproxy,
        "7_coluna_improxyCondominioId_existe": temColuna,
        "8_registos_com_improxyCondominioId_preenchido": preenchidos,
        "9_exemplo_condominios": condominiosExemplo,
        "10_exemplo_improxy": improxyExemplo,
        "11_conflitos_codigos": conflitos,
      };
    } catch (error) {
      throw new Error(`Erro na auditoria: ${error instanceof Error ? error.message : String(error)}`);
    }
  }),
});
