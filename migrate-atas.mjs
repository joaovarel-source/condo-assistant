import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

const [cols] = await conn.execute('DESCRIBE atas');
const fields = cols.map(c => c.Field);
console.log('Campos actuais:', fields);

if (!fields.includes('dataAssembleia')) {
  await conn.execute('ALTER TABLE atas ADD COLUMN dataAssembleia DATE NULL');
  console.log('Campo dataAssembleia adicionado');
} else {
  console.log('Campo dataAssembleia já existe');
}

if (!fields.includes('tipo')) {
  await conn.execute("ALTER TABLE atas ADD COLUMN tipo ENUM('ordinaria','extraordinaria') NULL");
  console.log('Campo tipo adicionado');
} else {
  console.log('Campo tipo já existe');
}

const [after] = await conn.execute('DESCRIBE atas');
console.log('Campos após migração:', after.map(c => c.Field + ':' + c.Type));

await conn.end();
