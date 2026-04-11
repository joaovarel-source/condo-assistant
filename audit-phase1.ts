import { getDb } from './server/db';
import { sql } from 'drizzle-orm';
import fs from 'fs';

const output: string[] = [];

function log(title: string, data: any) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`${title}`);
  console.log(`${'='.repeat(80)}`);
  console.log(JSON.stringify(data, null, 2));
  output.push(`\n${'='.repeat(80)}\n${title}\n${'='.repeat(80)}\n${JSON.stringify(data, null, 2)}`);
}

async function runAudit() {
  try {
    const db = await getDb();
    if (!db) throw new Error('Erro ao conectar à base de dados');

    // 1. Listar todas as tabelas que possuem coluna condominioId
    console.log('\n[1/13] Listando tabelas com condominioId...');
    const tablesWithCondominioId = await db.execute(sql`
      SELECT 
        TABLE_NAME,
        COLUMN_NAME,
        COLUMN_TYPE,
        IS_NULLABLE,
        COLUMN_KEY
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND COLUMN_NAME = 'condominioId'
      ORDER BY TABLE_NAME
    `);
    log('1. TABELAS COM condominioId', tablesWithCondominioId);

    // 2. Listar todas as Foreign Keys que referenciam condominios
    console.log('[2/13] Listando FKs para condominios...');
    const fkCondominios = await db.execute(sql`
      SELECT 
        CONSTRAINT_NAME,
        TABLE_NAME,
        COLUMN_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = DATABASE()
        AND REFERENCED_TABLE_NAME = 'condominios'
      ORDER BY TABLE_NAME
    `);
    log('2. FOREIGN KEYS PARA condominios', fkCondominios);

    // 3. Contar registos em condominios
    console.log('[3/13] Contando registos em condominios...');
    const condominiosCount = await db.execute(sql`
      SELECT 
        'condominios' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT userId) as usuarios_unicos,
        COUNT(DISTINCT codigo) as codigos_unicos
      FROM condominios
    `);
    log('3. CONTAGEM: condominios', condominiosCount);

    // 4. Contar registos em improxyCondominios
    console.log('[4/13] Contando registos em improxyCondominios...');
    const improxyCount = await db.execute(sql`
      SELECT 
        'improxyCondominios' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT userId) as usuarios_unicos,
        COUNT(DISTINCT code) as codigos_unicos
      FROM improxyCondominios
    `);
    log('4. CONTAGEM: improxyCondominios', improxyCount);

    // 5. Contar registos por tabela com condominioId
    console.log('[5/13] Contando registos por módulo...');
    const modulosCounts = await db.execute(sql`
      SELECT 
        'inspecoes' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM inspecoes
      UNION ALL
      SELECT 
        'assembleias' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM assembleias
      UNION ALL
      SELECT 
        'atas' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM atas
      UNION ALL
      SELECT 
        'ocorrencias' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM ocorrencias
      UNION ALL
      SELECT 
        'sinistros' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM sinistros
      UNION ALL
      SELECT 
        'obras' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM obras
      UNION ALL
      SELECT 
        'quotaExtra' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM quotaExtra
      UNION ALL
      SELECT 
        'faturacao' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM faturacao
      UNION ALL
      SELECT 
        'calendario' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM calendario
      UNION ALL
      SELECT 
        'extintores' as tabela,
        COUNT(*) as total_registos,
        COUNT(DISTINCT condominioId) as condominios_unicos
      FROM extintores
    `);
    log('5. CONTAGEM POR MÓDULO', modulosCounts);

    // 6. Listar todos os condominioId únicos usados
    console.log('[6/13] Listando condominioId únicos usados...');
    const usedCondominioIds = await db.execute(sql`
      SELECT DISTINCT condominioId FROM inspecoes WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM assembleias WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM atas WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM ocorrencias WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM sinistros WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM obras WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM quotaExtra WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM faturacao WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM calendario WHERE condominioId IS NOT NULL
      UNION
      SELECT DISTINCT condominioId FROM extintores WHERE condominioId IS NOT NULL
      ORDER BY condominioId
    `);
    log('6. condominioId ÚNICOS USADOS EM MÓDULOS', usedCondominioIds);

    // 7. Comparar: condominioId usados vs IDs que existem em condominios
    console.log('[7/13] Comparando IDs usados vs existentes...');
    const existingCondominioIds = await db.execute(sql`
      SELECT DISTINCT id FROM condominios ORDER BY id
    `);
    log('7. IDs EXISTENTES EM condominios', existingCondominioIds);

    // 8. Identificar registos órfãos
    console.log('[8/13] Identificando registos órfãos...');
    const orphanedRecords = await db.execute(sql`
      SELECT 
        'inspecoes' as tabela,
        COUNT(*) as registos_orfaos
      FROM inspecoes
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'assembleias' as tabela,
        COUNT(*) as registos_orfaos
      FROM assembleias
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'atas' as tabela,
        COUNT(*) as registos_orfaos
      FROM atas
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'ocorrencias' as tabela,
        COUNT(*) as registos_orfaos
      FROM ocorrencias
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'sinistros' as tabela,
        COUNT(*) as registos_orfaos
      FROM sinistros
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'obras' as tabela,
        COUNT(*) as registos_orfaos
      FROM obras
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'quotaExtra' as tabela,
        COUNT(*) as registos_orfaos
      FROM quotaExtra
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'faturacao' as tabela,
        COUNT(*) as registos_orfaos
      FROM faturacao
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'calendario' as tabela,
        COUNT(*) as registos_orfaos
      FROM calendario
      WHERE condominioId NOT IN (SELECT id FROM condominios)
      UNION ALL
      SELECT 
        'extintores' as tabela,
        COUNT(*) as registos_orfaos
      FROM extintores
      WHERE condominioId NOT IN (SELECT id FROM condominios)
    `);
    log('8. REGISTOS ÓRFÃOS (sem correspondência em condominios)', orphanedRecords);

    // 9. Comparar condominios vs improxyCondominios por codigo
    console.log('[9/13] Comparando condominios vs improxyCondominios...');
    const comparisonByCode = await db.execute(sql`
      SELECT 
        c.id as condominios_id,
        c.codigo as condominios_codigo,
        c.nome as condominios_nome,
        ic.id as improxy_id,
        ic.code as improxy_code,
        ic.name as improxy_name,
        CASE 
          WHEN c.codigo = ic.code THEN 'MATCH'
          WHEN c.codigo IS NULL THEN 'CONDOMINIO_SEM_CODIGO'
          WHEN ic.code IS NULL THEN 'IMPROXY_SEM_CODE'
          ELSE 'MISMATCH'
        END as status
      FROM condominios c
      LEFT JOIN improxyCondominios ic ON c.codigo = ic.code AND c.userId = ic.userId
      UNION ALL
      SELECT 
        c.id as condominios_id,
        c.codigo as condominios_codigo,
        c.nome as condominios_nome,
        ic.id as improxy_id,
        ic.code as improxy_code,
        ic.name as improxy_name,
        'IMPROXY_SEM_CONDOMINIO_LOCAL' as status
      FROM improxyCondominios ic
      LEFT JOIN condominios c ON ic.code = c.codigo AND ic.userId = c.userId
      WHERE c.id IS NULL
      ORDER BY condominios_codigo, improxy_code
    `);
    log('9. CORRESPONDÊNCIA condominios ↔ improxyCondominios', comparisonByCode);

    // 10. Identificar códigos duplicados em condominios
    console.log('[10/13] Identificando códigos duplicados em condominios...');
    const duplicateCodesCondominios = await db.execute(sql`
      SELECT 
        codigo,
        COUNT(*) as duplicatas
      FROM condominios
      WHERE codigo IS NOT NULL
      GROUP BY codigo
      HAVING COUNT(*) > 1
      ORDER BY duplicatas DESC
    `);
    log('10. CÓDIGOS DUPLICADOS EM condominios', duplicateCodesCondominios);

    // 11. Identificar códigos duplicados em improxyCondominios
    console.log('[11/13] Identificando códigos duplicados em improxyCondominios...');
    const duplicateCodesImproxy = await db.execute(sql`
      SELECT 
        code,
        COUNT(*) as duplicatas
      FROM improxyCondominios
      WHERE code IS NOT NULL
      GROUP BY code
      HAVING COUNT(*) > 1
      ORDER BY duplicatas DESC
    `);
    log('11. CÓDIGOS DUPLICADOS EM improxyCondominios', duplicateCodesImproxy);

    // 12. Listar condominios sem correspondência em improxyCondominios
    console.log('[12/13] Listando condominios sem improxy...');
    const condominiosSemImproxy = await db.execute(sql`
      SELECT 
        c.id,
        c.codigo,
        c.nome,
        'SEM_IMPROXY' as status
      FROM condominios c
      LEFT JOIN improxyCondominios ic ON c.codigo = ic.code AND c.userId = ic.userId
      WHERE ic.id IS NULL
      ORDER BY c.codigo
    `);
    log('12. condominios SEM CORRESPONDÊNCIA EM improxyCondominios', condominiosSemImproxy);

    // 13. Listar improxyCondominios sem correspondência em condominios
    console.log('[13/13] Listando improxy sem condominios locais...');
    const improxySemCondominios = await db.execute(sql`
      SELECT 
        ic.id,
        ic.code,
        ic.name,
        'SEM_CONDOMINIO_LOCAL' as status
      FROM improxyCondominios ic
      LEFT JOIN condominios c ON ic.code = c.codigo AND ic.userId = c.userId
      WHERE c.id IS NULL
      ORDER BY ic.code
    `);
    log('13. improxyCondominios SEM CORRESPONDÊNCIA EM condominios', improxySemCondominios);

    // Salvar relatório
    const report = output.join('\n');
    fs.writeFileSync('/home/ubuntu/condo-assistant/AUDITORIA-RESULTADO.txt', report);
    console.log('\n✅ Auditoria concluída! Relatório salvo em: AUDITORIA-RESULTADO.txt');

  } catch (error: any) {
    console.error('❌ Erro na auditoria:', error.message);
    process.exit(1);
  }
}

runAudit();
