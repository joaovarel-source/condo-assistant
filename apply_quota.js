const mysql = require('mysql2/promise');
const fs = require('fs');

async function applyMigration() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  const sql = fs.readFileSync('./drizzle/0026_quota_extra_create.sql', 'utf-8');
  
  try {
    await connection.execute(sql);
    console.log('✓ Migration 0026 applied successfully');
  } catch (error) {
    console.error('✗ Migration error:', error.message);
  } finally {
    await connection.end();
  }
}

applyMigration();
