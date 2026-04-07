import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const sqls = [
  'ALTER TABLE `faturacao` ADD COLUMN `banco` VARCHAR(255) NULL',
  'ALTER TABLE `faturacao` ADD COLUMN `codigoEmpresa` VARCHAR(100) NULL',
  'ALTER TABLE `faturacao` ADD COLUMN `codigoUtilizador` VARCHAR(100) NULL',
  'ALTER TABLE `faturacao` ADD COLUMN `password` TEXT NULL',
  'ALTER TABLE `faturacao` ADD COLUMN `token` TEXT NULL',
  'ALTER TABLE `faturacao` ADD COLUMN `fornecedores` TEXT NULL',
  'ALTER TABLE `faturacao` ADD COLUMN `contactosAdministracao` TEXT NULL',
  'ALTER TABLE `faturacao` ADD COLUMN `saldoData` TEXT NULL',
];

try {
  for (const sql of sqls) {
    try {
      await connection.execute(sql);
      console.log(`✅ ${sql.split('ADD COLUMN')[1].split(' ')[1]}`);
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log(`⚠️ ${sql.split('ADD COLUMN')[1].split(' ')[1]} (already exists)`);
      } else {
        throw e;
      }
    }
  }
  const [rows] = await connection.execute('DESCRIBE faturacao');
  console.log('\nFinal columns:', rows.map(r => r.Field).join(', '));
} finally {
  await connection.end();
}
