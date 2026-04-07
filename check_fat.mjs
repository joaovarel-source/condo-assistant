import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
try {
  const [rows] = await connection.execute('DESCRIBE faturacao');
  console.log('Current faturacao columns:');
  rows.forEach(r => console.log(`  - ${r.Field}: ${r.Type}`));
} finally {
  await connection.end();
}
