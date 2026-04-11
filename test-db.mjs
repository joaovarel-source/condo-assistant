import { drizzle } from 'drizzle-orm/mysql2/promise';
import mysql from 'mysql2/promise';
import * as schema from './drizzle/schema.ts';

const connection = await mysql.createConnection({
  host: process.env.DATABASE_URL?.split('@')[1]?.split('/')[0] || 'localhost',
  user: process.env.DATABASE_URL?.split('//')[1]?.split(':')[0] || 'root',
  password: process.env.DATABASE_URL?.split(':')[2]?.split('@')[0] || '',
  database: process.env.DATABASE_URL?.split('/').pop() || 'condo',
});

const db = drizzle(connection, { schema });

const result = await db.select().from(schema.improxyCondominios).where(schema.eq(schema.improxyCondominios.id, 2)).limit(1);
console.log('improxyCondominios.id=2:', JSON.stringify(result, null, 2));

process.exit(0);
