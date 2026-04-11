import mysql from 'mysql2/promise';

async function completeAudit() {
  let connection;
  try {
    const dbUrl = process.env.DATABASE_URL;
    connection = await mysql.createConnection(dbUrl);

    console.log("=== AUDITORIA COMPLETA ===\n");

    // 1. Contagem
    console.log("1. CONTAGEM:");
    const [counts] = await connection.query(`
      SELECT 'condominios' as tabela, COUNT(*) as total FROM condominios 
      UNION ALL 
      SELECT 'improxyCondominios' as tabela, COUNT(*) as total FROM improxyCondominios
    `);
    counts.forEach(c => console.log(`  - ${c.tabela}: ${c.total}`));
    console.log();

    // 2. Correspondências
    console.log("2. CORRESPONDÊNCIAS (primeiros 20):");
    const [joins] = await connection.query(`
      SELECT 
        c.id as cond_id, 
        c.nome,
        i.id as improxy_id,
        i.name,
        i.localCondominioId
      FROM condominios c
      LEFT JOIN improxyCondominios i ON c.id = i.localCondominioId
      LIMIT 20
    `);
    console.log(JSON.stringify(joins, null, 2));
    console.log();

    // 3. Órfãos (condominios sem correspondência em improxy)
    console.log("3. ÓRFÃOS:");
    const [orfaos] = await connection.query(`
      SELECT COUNT(*) as orfaos
      FROM condominios c
      LEFT JOIN improxyCondominios i ON c.id = i.localCondominioId
      WHERE i.id IS NULL
    `);
    console.log(`  - Órfãos em condominios: ${orfaos[0].orfaos}`);
    
    // Listar órfãos
    const [orfaosList] = await connection.query(`
      SELECT c.id, c.nome
      FROM condominios c
      LEFT JOIN improxyCondominios i ON c.id = i.localCondominioId
      WHERE i.id IS NULL
      LIMIT 10
    `);
    if (orfaosList.length > 0) {
      console.log("  Exemplos de órfãos:");
      orfaosList.forEach(o => console.log(`    - id: ${o.id}, nome: ${o.nome}`));
    }
    console.log();

    // 4. Improxy sem correspondência local
    console.log("4. IMPROXY SEM CORRESPONDÊNCIA LOCAL:");
    const [improxyOrfaos] = await connection.query(`
      SELECT COUNT(*) as orfaos
      FROM improxyCondominios i
      LEFT JOIN condominios c ON c.id = i.localCondominioId
      WHERE c.id IS NULL
    `);
    console.log(`  - Improxy sem correspondência: ${improxyOrfaos[0].orfaos}`);

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("ERRO:", error instanceof Error ? error.message : String(error));
    if (connection) await connection.end();
    process.exit(1);
  }
}

completeAudit();
