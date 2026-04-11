-- ============================================================================
-- AUDITORIA FASE 1: MAPEAR TODAS AS TABELAS COM condominioId E FKs
-- ============================================================================

-- 1. Listar todas as tabelas que possuem coluna condominioId
SELECT 
  TABLE_NAME,
  COLUMN_NAME,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_KEY
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND COLUMN_NAME = 'condominioId'
ORDER BY TABLE_NAME;

-- 2. Listar todas as Foreign Keys que referenciam condominios
SELECT 
  CONSTRAINT_NAME,
  TABLE_NAME,
  COLUMN_NAME,
  REFERENCED_TABLE_NAME,
  REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = DATABASE()
  AND REFERENCED_TABLE_NAME = 'condominios'
ORDER BY TABLE_NAME;

-- 3. Contar registos em condominios
SELECT 
  'condominios' as tabela,
  COUNT(*) as total_registos,
  COUNT(DISTINCT userId) as usuarios_unicos,
  COUNT(DISTINCT codigo) as codigos_unicos
FROM condominios;

-- 4. Contar registos em improxyCondominios
SELECT 
  'improxyCondominios' as tabela,
  COUNT(*) as total_registos,
  COUNT(DISTINCT userId) as usuarios_unicos,
  COUNT(DISTINCT code) as codigos_unicos
FROM improxyCondominios;

-- 5. Contar registos por tabela com condominioId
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
FROM extintores;

-- 6. Listar todos os condominioId únicos usados em todas as tabelas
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
ORDER BY condominioId;

-- 7. Comparar: condominioId usados vs IDs que existem em condominios
SELECT 
  'Usados em módulos' as origem,
  COUNT(*) as total
FROM (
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
) as modulos
UNION ALL
SELECT 
  'Existem em condominios' as origem,
  COUNT(DISTINCT id) as total
FROM condominios;

-- 8. Identificar registos órfãos (condominioId que não existem em condominios)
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
WHERE condominioId NOT IN (SELECT id FROM condominios);

-- 9. Comparar condominios vs improxyCondominios por codigo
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
FULL OUTER JOIN improxyCondominios ic ON c.codigo = ic.code AND c.userId = ic.userId
WHERE c.userId = 1  -- Ajustar para userId real
ORDER BY c.codigo, ic.code;

-- 10. Identificar códigos duplicados em condominios
SELECT 
  codigo,
  COUNT(*) as duplicatas
FROM condominios
WHERE codigo IS NOT NULL
GROUP BY codigo
HAVING COUNT(*) > 1
ORDER BY duplicatas DESC;

-- 11. Identificar códigos duplicados em improxyCondominios
SELECT 
  code,
  COUNT(*) as duplicatas
FROM improxyCondominios
WHERE code IS NOT NULL
GROUP BY code
HAVING COUNT(*) > 1
ORDER BY duplicatas DESC;

-- 12. Listar condominios sem correspondência em improxyCondominios
SELECT 
  c.id,
  c.codigo,
  c.nome,
  'SEM_IMPROXY' as status
FROM condominios c
LEFT JOIN improxyCondominios ic ON c.codigo = ic.code AND c.userId = ic.userId
WHERE ic.id IS NULL
ORDER BY c.codigo;

-- 13. Listar improxyCondominios sem correspondência em condominios
SELECT 
  ic.id,
  ic.code,
  ic.name,
  'SEM_CONDOMINIO_LOCAL' as status
FROM improxyCondominios ic
LEFT JOIN condominios c ON ic.code = c.codigo AND ic.userId = c.userId
WHERE c.id IS NULL
ORDER BY ic.code;
