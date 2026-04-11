#!/usr/bin/env node
/**
 * AUDITORIA REAL - Verificar estado das tabelas sem qualquer alteração
 * Apenas SELECT queries para validar dados
 */

import { createConnection } from 'mysql2/promise';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'condo_assist',
};

async function runAudit() {
  let connection;
  try {
    connection = await createConnection(dbConfig);
    
    console.log('\n========== AUDITORIA REAL DAS TABELAS ==========\n');
    
    // 1. Contar registos em condominios
    const [condominiosCount] = await connection.execute(
      'SELECT COUNT(*) as total FROM condominios'
    );
    console.log(`1. Registos em condominios: ${condominiosCount[0].total}`);
    
    // 2. Contar registos em improxyCondominios
    const [improxyCount] = await connection.execute(
      'SELECT COUNT(*) as total FROM improxyCondominios'
    );
    console.log(`2. Registos em improxyCondominios: ${improxyCount[0].total}`);
    
    // 3. Contar registos em condominios com codigo preenchido
    const [condominiosComCodigo] = await connection.execute(
      'SELECT COUNT(*) as total FROM condominios WHERE codigo IS NOT NULL AND codigo != ""'
    );
    console.log(`3. Registos em condominios com codigo: ${condominiosComCodigo[0].total}`);
    
    // 4. Contar correspondências possíveis (codigo + userId)
    const [correspondencias] = await connection.execute(`
      SELECT COUNT(DISTINCT c.id) as total
      FROM condominios c
      INNER JOIN improxyCondominios i ON c.codigo = i.code AND c.userId = i.userId
    `);
    console.log(`4. Correspondências possíveis (codigo + userId): ${correspondencias[0].total}`);
    
    // 5. Registos em condominios SEM correspondência
    const [orfaosCondominios] = await connection.execute(`
      SELECT COUNT(c.id) as total
      FROM condominios c
      LEFT JOIN improxyCondominios i ON c.codigo = i.code AND c.userId = i.userId
      WHERE i.id IS NULL
    `);
    console.log(`5. Registos em condominios SEM correspondência: ${orfaosCondominios[0].total}`);
    
    // 6. Registos em improxyCondominios SEM correspondência
    const [orfaosImproxy] = await connection.execute(`
      SELECT COUNT(i.id) as total
      FROM improxyCondominios i
      LEFT JOIN condominios c ON i.code = c.codigo AND i.userId = c.userId
      WHERE c.id IS NULL
    `);
    console.log(`6. Registos em improxyCondominios SEM correspondência: ${orfaosImproxy[0].total}`);
    
    // 7. Verificar se condominios tem coluna improxyCondominioId
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'condominios' AND COLUMN_NAME = 'improxyCondominioId'
    `);
    console.log(`\n7. Coluna improxyCondominioId em condominios: ${columns.length > 0 ? 'SIM' : 'NÃO'}`);
    
    // 8. Contar registos em condominios com improxyCondominioId preenchido
    if (columns.length > 0) {
      const [preenchidos] = await connection.execute(
        'SELECT COUNT(*) as total FROM condominios WHERE improxyCondominioId IS NOT NULL'
      );
      console.log(`8. Registos com improxyCondominioId preenchido: ${preenchidos[0].total}`);
    }
    
    // 9. Verificar dados de exemplo
    console.log('\n========== DADOS DE EXEMPLO ==========\n');
    
    const [condominiosExemplo] = await connection.execute(
      'SELECT id, codigo, nome, userId FROM condominios LIMIT 3'
    );
    console.log('Exemplo de condominios:');
    console.log(JSON.stringify(condominiosExemplo, null, 2));
    
    const [improxyExemplo] = await connection.execute(
      'SELECT id, code, name, userId FROM improxyCondominios LIMIT 3'
    );
    console.log('\nExemplo de improxyCondominios:');
    console.log(JSON.stringify(improxyExemplo, null, 2));
    
    // 10. Verificar se há conflitos (mesmo codigo em múltiplos registos)
    const [conflitos] = await connection.execute(`
      SELECT codigo, COUNT(*) as count 
      FROM condominios 
      WHERE codigo IS NOT NULL 
      GROUP BY codigo 
      HAVING count > 1
    `);
    console.log(`\n10. Códigos duplicados em condominios: ${conflitos.length}`);
    if (conflitos.length > 0) {
      console.log(JSON.stringify(conflitos, null, 2));
    }
    
    console.log('\n========== FIM DA AUDITORIA ==========\n');
    
  } catch (error) {
    console.error('Erro na auditoria:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

runAudit();
