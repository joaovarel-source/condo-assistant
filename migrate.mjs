import mysql from 'mysql2/promise';
import fs from 'fs';

const conn = await mysql.createConnection(process.env.DATABASE_URL);
const sql = fs.readFileSync('drizzle/0020_condominios_add_columns_safe.sql', 'utf8');

const statements = sql.split(';').filter(s => s.trim() && !s.trim().startsWith('--'));

console.log('=== Applying Migration 0020 (Condominios ADD COLUMNS) ===');
console.log('Statements to execute:', statements.length);
console.log('');

for (let i = 0; i < statements.length; i++) {
  const stmt = statements[i].trim();
  if (stmt) {
    try {
      console.log('Executing statement', i + 1, '...');
      await conn.query(stmt);
      console.log('✓ Success');
    } catch (e) {
      if (e.message.includes('Duplicate column')) {
        console.log('✓ Success (column already exists)');
      } else {
        console.error('✗ Error:', e.message);
        throw e;
      }
    }
  }
}

console.log('');
console.log('=== Verifying Table Structure ===');
const [cols] = await conn.query('DESCRIBE condominios');
console.log('Total columns:', cols.length);
console.log('');
console.log('New columns added:');
const newCols = ['codigo', 'morada', 'zonas', 'seguroColetivo', 'iban', 'gestor', 'inicioExercicio', 'fimExercicio'];
newCols.forEach(col => {
  const exists = cols.some(c => c.Field === col);
  console.log('  ' + (exists ? '✓' : '✗') + ' ' + col);
});

console.log('');
console.log('=== Data Verification ===');
const [count] = await conn.query('SELECT COUNT(*) as cnt FROM condominios');
console.log('Condominios records:', count[0].cnt);

await conn.end();
console.log('');
console.log('✓ Migration 0020 completed successfully!');
