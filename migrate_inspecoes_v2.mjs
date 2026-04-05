import mysql from 'mysql2/promise';
import fs from 'fs';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

console.log('=== Applying Migration 0021 (Inspecoes ADD COLUMNS - WITHOUT AFTER) ===');
const sql0021 = fs.readFileSync('drizzle/0021_inspecoes_add_columns_safe.sql', 'utf8');
const statements0021 = sql0021.split(';').filter(s => s.trim() && !s.trim().startsWith('--'));

for (let i = 0; i < statements0021.length; i++) {
  const stmt = statements0021[i].trim();
  if (stmt) {
    try {
      console.log('Executing statement', i + 1, '...');
      // Remove AFTER clause to avoid issues with non-existent columns
      const cleanStmt = stmt.replace(/AFTER `[^`]+`/g, '');
      await conn.query(cleanStmt);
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
console.log('=== Applying Migration 0022 (Inspecoes UPDATE DATA) ===');
const sql0022 = fs.readFileSync('drizzle/0022_inspecoes_migrate_data_safe.sql', 'utf8');
const statements0022 = sql0022.split(';').filter(s => s.trim() && !s.trim().startsWith('--'));

for (let i = 0; i < statements0022.length; i++) {
  const stmt = statements0022[i].trim();
  if (stmt) {
    try {
      console.log('Executing statement', i + 1, '...');
      const result = await conn.query(stmt);
      console.log('✓ Success', result[0].affectedRows ? `(${result[0].affectedRows} rows updated)` : '');
    } catch (e) {
      console.error('✗ Error:', e.message);
      throw e;
    }
  }
}

console.log('');
console.log('=== Verifying Table Structure ===');
const [cols] = await conn.query('DESCRIBE inspecoes');
console.log('Total columns:', cols.length);
console.log('');
console.log('New columns added:');
const newCols = ['tipoInspecao', 'entidadeEmpresa', 'tecnico', 'dataUltimaInspecao', 'dataProximaInspecao', 'diasAteProximaInspecao', 'referenciaRelatorio', 'numeroCertificado', 'obrigatoria'];
newCols.forEach(col => {
  const exists = cols.some(c => c.Field === col);
  console.log('  ' + (exists ? '✓' : '✗') + ' ' + col);
});

console.log('');
console.log('=== Data Verification ===');
const [count] = await conn.query('SELECT COUNT(*) as cnt FROM inspecoes');
console.log('Inspecoes records:', count[0].cnt);

await conn.end();
console.log('');
console.log('✓ Migrations 0021-0022 completed successfully!');
