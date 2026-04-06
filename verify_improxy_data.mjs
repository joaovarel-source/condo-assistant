import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

console.log('=== VERIFICAÇÃO: Dados do Improxy na BD ===\n');

// Check improxyCondominios table
const [improxy_cols] = await conn.query('DESCRIBE improxyCondominios');
console.log('Tabela improxyCondominios:');
console.log('  Colunas:', improxy_cols.map(c => c.Field).join(', '));

const [improxy_count] = await conn.query('SELECT COUNT(*) as cnt FROM improxyCondominios');
console.log('  Registos:', improxy_count[0].cnt);

if (improxy_count[0].cnt > 0) {
  const [improxy_data] = await conn.query('SELECT id, userId, improxyId, code, name, city FROM improxyCondominios LIMIT 3');
  console.log('  Primeiros 3 registos:');
  improxy_data.forEach((row, i) => {
    console.log(`    ${i+1}. ID=${row.id}, Code=${row.code}, Name=${row.name}, City=${row.city}`);
  });
}

// Check condominios table
console.log('\nTabela condominios (manual):');
const [cond_count] = await conn.query('SELECT COUNT(*) as cnt FROM condominios');
console.log('  Registos:', cond_count[0].cnt);

// Check if improxyCondominios has localCondominioId links
console.log('\nVerificação de Links:');
const [links] = await conn.query('SELECT COUNT(*) as cnt FROM improxyCondominios WHERE localCondominioId IS NOT NULL');
console.log('  improxyCondominios com localCondominioId:', links[0].cnt);

const [no_links] = await conn.query('SELECT COUNT(*) as cnt FROM improxyCondominios WHERE localCondominioId IS NULL');
console.log('  improxyCondominios SEM localCondominioId:', no_links[0].cnt);

console.log('\n✓ Verificação completa!');
await conn.end();
