import mysql from 'mysql2/promise';

async function testDB() {
  let connection;
  try {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      console.error("DATABASE_URL não definido");
      process.exit(1);
    }

    console.log("Conectando à BD...");
    connection = await mysql.createConnection(dbUrl);
    console.log("✅ Conectado!\n");

    // 1. Contar registos
    console.log("1. CONTAGEM:");
    const [counts] = await connection.query(
      "SELECT 'condominios' as tabela, COUNT(*) as total FROM condominios UNION ALL SELECT 'improxyCondominios' as tabela, COUNT(*) as total FROM improxyCondominios"
    );
    console.log(counts);
    console.log();

    // 2. JOIN por codigo (primeiros 20)
    console.log("2. CORRESPONDÊNCIAS (primeiros 20):");
    const [joins] = await connection.query(`
      SELECT 
        c.id as cond_id, 
        c.codigo, 
        c.nome,
        i.id as improxy_id,
        i.code,
        i.name
      FROM condominios c
      LEFT JOIN improxyCondominios i ON c.codigo = i.code AND c.userId = i.userId
      LIMIT 20
    `);
    console.log(joins);
    console.log();

    // 3. Contar órfãos
    console.log("3. ÓRFÃOS:");
    const [orfaos] = await connection.query(`
      SELECT COUNT(*) as orfaos_condominios
      FROM condominios c
      LEFT JOIN improxyCondominios i ON c.codigo = i.code AND c.userId = i.userId
      WHERE i.id IS NULL
    `);
    console.log(orfaos);

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("ERRO:", error instanceof Error ? error.message : String(error));
    if (connection) await connection.end();
    process.exit(1);
  }
}

testDB();
