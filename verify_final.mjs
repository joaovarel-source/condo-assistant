import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

console.log('=== FINAL VERIFICATION: Backend-BD Alignment ===\n');

// Check condominios table
console.log('**CONDOMINIOS TABLE**');
const [cond_cols] = await conn.query('DESCRIBE condominios');
console.log('Total columns in BD:', cond_cols.length);
const cond_expected = ['codigo', 'morada', 'zonas', 'seguroColetivo', 'iban', 'gestor', 'inicioExercicio', 'fimExercicio'];
console.log('New columns added:');
cond_expected.forEach(col => {
  const exists = cond_cols.some(c => c.Field === col);
  console.log('  ' + (exists ? '✓' : '✗') + ' ' + col);
});
const [cond_count] = await conn.query('SELECT COUNT(*) as cnt FROM condominios');
console.log('Records:', cond_count[0].cnt);

// Check inspecoes table
console.log('\n**INSPECOES TABLE**');
const [insp_cols] = await conn.query('DESCRIBE inspecoes');
console.log('Total columns in BD:', insp_cols.length);
const insp_expected = ['tipoInspecao', 'entidadeEmpresa', 'tecnico', 'dataUltimaInspecao', 'dataProximaInspecao', 'diasAteProximaInspecao', 'referenciaRelatorio', 'numeroCertificado', 'obrigatoria'];
console.log('New columns added:');
insp_expected.forEach(col => {
  const exists = insp_cols.some(c => c.Field === col);
  console.log('  ' + (exists ? '✓' : '✗') + ' ' + col);
});
const [insp_count] = await conn.query('SELECT COUNT(*) as cnt FROM inspecoes');
console.log('Records:', insp_count[0].cnt);

// Check old columns still exist (for safety)
console.log('\n**OLD COLUMNS (PRESERVED FOR SAFETY)**');
const old_cols = ['categoria', 'entidadeResponsavel', 'dataInspecao', 'dataProxima', 'validade', 'estadoAnalise'];
old_cols.forEach(col => {
  const exists = insp_cols.some(c => c.Field === col);
  console.log('  ' + (exists ? '✓' : '✗') + ' ' + col + ' (preserved)');
});

console.log('\n✓ Final verification complete!');
await conn.end();
