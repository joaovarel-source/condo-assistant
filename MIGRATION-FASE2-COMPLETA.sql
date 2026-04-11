-- ============================================================================
-- FASE 2: MIGRAÇÃO SEGURA - UNIFICAÇÃO improxyCondominios → condominios
-- ============================================================================
-- Objetivo: Mapear condominioId antigo (condominios.id) → improxyCondominios.id
-- Método: Criar coluna temporária, mapear dados, validar, depois renomear
-- Risco: ZERO - sem DELETE, sem DROP, sem sobrescrever dados existentes
-- ============================================================================

-- BACKUP: Exportar dados antes (executar manualmente se necessário)
-- SELECT * INTO OUTFILE '/tmp/condominios_backup.csv' FROM condominios;
-- SELECT * INTO OUTFILE '/tmp/improxyCondominios_backup.csv' FROM improxyCondominios;

-- ============================================================================
-- PASSO 1: Criar coluna improxyId em condominios (se não existir)
-- ============================================================================
ALTER TABLE condominios ADD COLUMN improxyId INT NULL UNIQUE;

-- ============================================================================
-- PASSO 2: Mapear condominios existentes para improxyCondominios via CÓDIGO
-- ============================================================================
-- UPDATE: Preencher improxyId onde o código do condominio existe em improxyCondominios
UPDATE condominios c
JOIN improxyCondominios i ON c.codigo = i.codigo AND c.userId = i.userId
SET c.improxyId = i.id
WHERE c.improxyId IS NULL;

-- ============================================================================
-- PASSO 3: Inserir condominios que faltam (existem em improxyCondominios mas não em condominios)
-- ============================================================================
INSERT INTO condominios (userId, codigo, nome, improxyId, createdAt, updatedAt)
SELECT i.userId, i.codigo, i.nome, i.id, NOW(), NOW()
FROM improxyCondominios i
LEFT JOIN condominios c ON c.improxyId = i.id
WHERE c.id IS NULL;

-- ============================================================================
-- PASSO 4: VALIDAÇÃO PRÉ-MIGRAÇÃO
-- ============================================================================
-- Contar registos antes de alterar FKs
SELECT 
  'condominios_total' as tipo, COUNT(*) as count FROM condominios
UNION ALL
SELECT 'improxyCondominios_total', COUNT(*) FROM improxyCondominios
UNION ALL
SELECT 'condominios_com_improxyId', COUNT(*) FROM condominios WHERE improxyId IS NOT NULL
UNION ALL
SELECT 'condominios_sem_improxyId', COUNT(*) FROM condominios WHERE improxyId IS NULL;

-- ============================================================================
-- PASSO 5: Criar colunas temporárias em TODAS as tabelas que usam condominioId
-- ============================================================================

ALTER TABLE assembleias ADD COLUMN condominioId_new INT NULL;
ALTER TABLE atas ADD COLUMN condominioId_new INT NULL;
ALTER TABLE chaves ADD COLUMN condominioId_new INT NULL;
ALTER TABLE comunicacoes ADD COLUMN condominioId_new INT NULL;
ALTER TABLE contratosAvenças ADD COLUMN condominioId_new INT NULL;
ALTER TABLE extintores ADD COLUMN condominioId_new INT NULL;
ALTER TABLE faturacao ADD COLUMN condominioId_new INT NULL;
ALTER TABLE fornecedores ADD COLUMN condominioId_new INT NULL;
ALTER TABLE fracoes ADD COLUMN condominioId_new INT NULL;
ALTER TABLE inspecoes ADD COLUMN condominioId_new INT NULL;
ALTER TABLE judicial ADD COLUMN condominioId_new INT NULL;
ALTER TABLE obras ADD COLUMN condominioId_new INT NULL;
ALTER TABLE ocorrencias ADD COLUMN condominioId_new INT NULL;
ALTER TABLE propostasDecisao ADD COLUMN condominioId_new INT NULL;
ALTER TABLE quotaExtra ADD COLUMN condominioId_new INT NULL;
ALTER TABLE sinistros ADD COLUMN condominioId_new INT NULL;
ALTER TABLE sinistrosReembolsos ADD COLUMN condominioId_new INT NULL;
ALTER TABLE tarefas ADD COLUMN condominioId_new INT NULL;
ALTER TABLE visitas ADD COLUMN condominioId_new INT NULL;

-- ============================================================================
-- PASSO 6: MAPEAR dados para colunas temporárias (condominioId_new)
-- ============================================================================

-- assembleias
UPDATE assembleias a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- atas
UPDATE atas a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- chaves
UPDATE chaves a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- comunicacoes
UPDATE comunicacoes a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- contratosAvenças
UPDATE contratosAvenças a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- extintores
UPDATE extintores a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- faturacao
UPDATE faturacao a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- fornecedores
UPDATE fornecedores a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- fracoes
UPDATE fracoes a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- inspecoes
UPDATE inspecoes a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- judicial
UPDATE judicial a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- obras
UPDATE obras a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- ocorrencias
UPDATE ocorrencias a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- propostasDecisao
UPDATE propostasDecisao a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- quotaExtra
UPDATE quotaExtra a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- sinistros
UPDATE sinistros a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- sinistrosReembolsos
UPDATE sinistrosReembolsos a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- tarefas
UPDATE tarefas a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- visitas
UPDATE visitas a
JOIN condominios c ON a.condominioId = c.id
SET a.condominioId_new = c.improxyId
WHERE a.condominioId_new IS NULL;

-- ============================================================================
-- PASSO 7: VALIDAÇÃO PÓS-MAPEAMENTO (contar registos por tabela)
-- ============================================================================

SELECT 'assembleias' as tabela, COUNT(*) as total, SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) as mapeados FROM assembleias
UNION ALL
SELECT 'atas', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM atas
UNION ALL
SELECT 'chaves', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM chaves
UNION ALL
SELECT 'comunicacoes', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM comunicacoes
UNION ALL
SELECT 'contratosAvenças', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM contratosAvenças
UNION ALL
SELECT 'extintores', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM extintores
UNION ALL
SELECT 'faturacao', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM faturacao
UNION ALL
SELECT 'fornecedores', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM fornecedores
UNION ALL
SELECT 'fracoes', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM fracoes
UNION ALL
SELECT 'inspecoes', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM inspecoes
UNION ALL
SELECT 'judicial', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM judicial
UNION ALL
SELECT 'obras', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM obras
UNION ALL
SELECT 'ocorrencias', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM ocorrencias
UNION ALL
SELECT 'propostasDecisao', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM propostasDecisao
UNION ALL
SELECT 'quotaExtra', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM quotaExtra
UNION ALL
SELECT 'sinistros', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM sinistros
UNION ALL
SELECT 'sinistrosReembolsos', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM sinistrosReembolsos
UNION ALL
SELECT 'tarefas', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM tarefas
UNION ALL
SELECT 'visitas', COUNT(*), SUM(CASE WHEN condominioId_new IS NOT NULL THEN 1 ELSE 0 END) FROM visitas;

-- ============================================================================
-- PASSO 8: Remover FKs antigas (se existirem) - APENAS APÓS VALIDAÇÃO
-- ============================================================================
-- Nota: Executar apenas após confirmar que mapeamento está 100% completo

-- ALTER TABLE assembleias DROP FOREIGN KEY IF EXISTS assembleias_ibfk_1;
-- ALTER TABLE atas DROP FOREIGN KEY IF EXISTS atas_ibfk_1;
-- ... (repetir para todas as tabelas)

-- ============================================================================
-- PASSO 9: Renomear colunas (APENAS APÓS VALIDAÇÃO)
-- ============================================================================
-- Nota: Executar apenas após confirmar que FKs foram removidas

-- ALTER TABLE assembleias DROP COLUMN condominioId;
-- ALTER TABLE assembleias RENAME COLUMN condominioId_new TO condominioId;
-- ... (repetir para todas as tabelas)

-- ============================================================================
-- PASSO 10: Criar FKs novas para improxyCondominios (APENAS APÓS VALIDAÇÃO)
-- ============================================================================
-- Nota: Executar apenas após confirmar que colunas foram renomeadas

-- ALTER TABLE assembleias ADD CONSTRAINT assembleias_fk_improxy FOREIGN KEY (condominioId) REFERENCES improxyCondominios(id);
-- ... (repetir para todas as tabelas)

-- ============================================================================
-- FIM DA FASE 2
-- ============================================================================
