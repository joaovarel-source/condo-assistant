import { getDb } from "./server/db.ts";
import { condominios, improxyCondominios } from "./drizzle/schema.ts";

async function runAudit() {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    console.log("=== AUDITORIA ===\n");

    // 1. Contar registos
    console.log("1. CONTAGEM:");
    const condCount = await db.select().from(condominios);
    const improxyCount = await db.select().from(improxyCondominios);
    
    console.log(`- total condominios: ${condCount.length}`);
    console.log(`- total improxyCondominios: ${improxyCount.length}\n`);

    // 2. JOIN por codigo (primeiros 20)
    console.log("2. CORRESPONDÊNCIAS (primeiros 20):");
    const joins = condCount.slice(0, 20).map((c) => {
      const match = improxyCount.find(
        (i) => i.code === c.codigo && i.userId === c.userId
      );
      return {
        cond_id: c.id,
        codigo: c.codigo,
        nome: c.nome,
        improxy_id: match?.id || null,
        code: match?.code || null,
        name: match?.name || null,
      };
    });
    
    console.log(JSON.stringify(joins, null, 2));
    console.log();

    // 3. Contar órfãos
    console.log("3. ÓRFÃOS:");
    const orfaos = condCount.filter((c) => {
      return !improxyCount.some(
        (i) => i.code === c.codigo && i.userId === c.userId
      );
    });
    
    console.log(`- órfãos em condominios: ${orfaos.length}`);
    if (orfaos.length > 0) {
      console.log("  Exemplos:", orfaos.slice(0, 5).map(o => ({ id: o.id, codigo: o.codigo, nome: o.nome })));
    }

    process.exit(0);
  } catch (error) {
    console.error("ERRO:", error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

runAudit();
