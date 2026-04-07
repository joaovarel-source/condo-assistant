import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const sql = `
ALTER TABLE \`faturacao\`
ADD COLUMN \`banco\` VARCHAR(255) NULL AFTER \`condominioId\`,
ADD COLUMN \`codigoEmpresa\` VARCHAR(100) NULL AFTER \`banco\`,
ADD COLUMN \`codigoUtilizador\` VARCHAR(100) NULL AFTER \`codigoEmpresa\`,
ADD COLUMN \`password\` TEXT NULL AFTER \`codigoUtilizador\`,
ADD COLUMN \`token\` TEXT NULL AFTER \`password\`,
ADD COLUMN \`fornecedores\` TEXT NULL AFTER \`token\`,
ADD COLUMN \`contactosAdministracao\` TEXT NULL AFTER \`fornecedores\`,
ADD COLUMN \`saldoData\` TEXT NULL AFTER \`contactosAdministracao\`;
`;

try {
  await connection.execute(sql);
  console.log('✅ Migration 0025 applied successfully');
  const [rows] = await connection.execute('DESCRIBE faturacao');
  console.log('Columns:', rows.map(r => r.Field).join(', '));
} catch (error) {
  if (error.code === 'ER_DUP_FIELDNAME') {
    console.log('⚠️ Columns already exist (idempotent)');
  } else {
    console.error('❌ Error:', error.message);
  }
} finally {
  await connection.end();
}
