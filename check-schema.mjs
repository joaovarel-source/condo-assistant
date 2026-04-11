import mysql from 'mysql2/promise';

async function checkSchema() {
  let connection;
  try {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      console.error("DATABASE_URL não definido");
      process.exit(1);
    }

    connection = await mysql.createConnection(dbUrl);

    // Verificar colunas de condominios
    console.log("=== SCHEMA REAL ===\n");
    console.log("1. COLUNAS DE CONDOMINIOS:");
    const [cols] = await connection.query("DESCRIBE condominios");
    console.log(cols.map(c => `  - ${c.Field} (${c.Type})`).join("\n"));
    console.log();

    // Verificar colunas de improxyCondominios
    console.log("2. COLUNAS DE IMPROXYCONTOMINIOS:");
    const [improxyCols] = await connection.query("DESCRIBE improxyCondominios");
    console.log(improxyCols.map(c => `  - ${c.Field} (${c.Type})`).join("\n"));
    console.log();

    // Tentar JOIN com coluna correta
    console.log("3. TENTANDO JOIN (primeiros 5):");
    try {
      const [joins] = await connection.query(`
        SELECT 
          c.id as cond_id, 
          c.nome,
          i.id as improxy_id,
          i.name
        FROM condominios c
        LEFT JOIN improxyCondominios i ON c.id = i.localCondominioId
        LIMIT 5
      `);
      console.log(JSON.stringify(joins, null, 2));
    } catch (e) {
      console.log("JOIN falhou:", e.message);
    }

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("ERRO:", error instanceof Error ? error.message : String(error));
    if (connection) await connection.end();
    process.exit(1);
  }
}

checkSchema();
