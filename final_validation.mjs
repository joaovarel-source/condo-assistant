import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

console.log('=== VALIDAÇÃO FINAL: Integração Improxy ===\n');

// 1. Contar dados
const [improxy] = await conn.query('SELECT COUNT(*) as cnt FROM improxyCondominios');
const [manual] = await conn.query('SELECT COUNT(*) as cnt FROM condominios');

console.log('1. CONTADORES:');
console.log(`   improxyCondominios: ${improxy[0].cnt} registos`);
console.log(`   condominios (manual): ${manual[0].cnt} registos`);

// 2. Verificar links
const [links] = await conn.query('SELECT COUNT(*) as cnt FROM improxyCondominios WHERE localCondominioId IS NOT NULL');
console.log(`\n2. LINKS ENTRE TABELAS:`);
console.log(`   improxyCondominios com localCondominioId: ${links[0].cnt}/${improxy[0].cnt}`);

// 3. Verificar dados de exemplo
const [sample] = await conn.query(`
  SELECT 
    ic.id, ic.code, ic.name, ic.city,
    c.id as condId, c.codigo, c.nome
  FROM improxyCondominios ic
  LEFT JOIN condominios c ON ic.localCondominioId = c.id
  LIMIT 3
`);

console.log(`\n3. AMOSTRA DE DADOS (3 primeiros):`);
sample.forEach((row, i) => {
  console.log(`   ${i+1}. Improxy[${row.id}]: ${row.code} - ${row.name}`);
  console.log(`      → Linked to Cond[${row.condId}]: ${row.codigo} - ${row.nome}`);
});

// 4. Verificar que não há duplicatas
const [dups] = await conn.query(`
  SELECT code, COUNT(*) as cnt 
  FROM improxyCondominios 
  GROUP BY code 
  HAVING cnt > 1
`);

console.log(`\n4. DUPLICATAS:`);
if (dups.length === 0) {
  console.log(`   ✓ Sem duplicatas encontradas`);
} else {
  console.log(`   ⚠ ${dups.length} códigos duplicados encontrados`);
}

// 5. Verificar userId
const [users] = await conn.query('SELECT DISTINCT userId FROM improxyCondominios');
console.log(`\n5. UTILIZADORES:`);
console.log(`   ${users.length} utilizador(es) com dados sincronizados`);

console.log(`\n✓ Validação completa!`);
await conn.end();
