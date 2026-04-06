import mysql from 'mysql2/promise';
import fs from 'fs';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

console.log('Aplicando migration 0023: Sinistros - Novos campos operacionais\n');

try {
  const sql = fs.readFileSync('drizzle/0023_sinistros_add_operational_fields.sql', 'utf-8');
  const statements = sql.split(';').filter(s => s.trim());
  
  for (const stmt of statements) {
    if (stmt.trim()) {
      console.log(`Executando: ${stmt.substring(0, 80)}...`);
      await conn.query(stmt);
    }
  }
  
  console.log('\n✓ Migration aplicada com sucesso!');
  
  // Verificar colunas
  const [cols] = await conn.query('DESCRIBE sinistros');
  const newCols = ['localizacao', 'numeroProcessoSeguradora', 'dataParticipacao', 'numeroProcessoPerito', 'agendamentoPeritagem', 'elementos', 'diaPedido', 'diaEnvio', 'elementosEnviados', 'email', 'hora'];
  const colNames = cols.map(c => c.Field);
  
  console.log('\nVerificação de colunas:');
  newCols.forEach(col => {
    const exists = colNames.includes(col);
    console.log(`  ${exists ? '✓' : '✗'} ${col}`);
  });
  
} catch (error) {
  console.error('Erro:', error.message);
}

await conn.end();
