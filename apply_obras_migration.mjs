import mysql from 'mysql2/promise';
import fs from 'fs';

const sql = fs.readFileSync('./drizzle/0024_obras_add_operational_fields.sql', 'utf-8');

// Use DATABASE_URL from environment
const url = new URL(process.env.DATABASE_URL);
const conn = await mysql.createConnection({
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  ssl: 'Amazon RDS' in url.hostname ? { rejectUnauthorized: false } : undefined,
});

try {
  const statements = sql.split(';').filter(s => s.trim());
  for (const stmt of statements) {
    if (stmt.trim()) {
      console.log('Executing:', stmt.substring(0, 80) + '...');
      await conn.execute(stmt);
    }
  }
  console.log('✅ Migration 0024 applied successfully');
} catch (err) {
  console.error('❌ Error:', err.message);
} finally {
  await conn.end();
}
