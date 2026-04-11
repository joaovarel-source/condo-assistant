-- MIGRATION ZERO-PERDA: Unificar improxyCondominios -> condominios
-- Sem apagar nem sobrescrever dados existentes

-- PASSO 1: ADD improxyId column
ALTER TABLE condominios ADD COLUMN improxyId INT NULL;

-- PASSO 2: Criar constraints de segurança (se não existirem)
ALTER TABLE condominios ADD UNIQUE KEY uk_userId_improxyId (userId, improxyId);
ALTER TABLE condominios ADD INDEX idx_codigo (codigo);

-- PASSO 3: MAPEAR dados sem sobrescrever
-- UPDATE: preencher improxyId onde está NULL, usando match por userId + codigo
UPDATE condominios c 
JOIN improxyCondominios i ON c.userId = i.userId AND c.codigo = i.codigo
SET c.improxyId = i.id
WHERE c.improxyId IS NULL;

-- PASSO 4: INSERIR os que faltam
-- INSERT: adicionar condominios de improxyCondominios que não existem em condominios
INSERT INTO condominios(userId, codigo, nome, improxyId, createdAt, updatedAt)
SELECT i.userId, i.codigo, i.nome, i.id, NOW(), NOW()
FROM improxyCondominios i
LEFT JOIN condominios c ON c.userId = i.userId AND c.improxyId = i.id
WHERE c.id IS NULL;

-- VALIDAÇÃO: contar registos
SELECT 'condominios total' as tipo, COUNT(*) as count FROM condominios
UNION ALL
SELECT 'improxyCondominios total', COUNT(*) FROM improxyCondominios
UNION ALL
SELECT 'condominios com improxyId', COUNT(*) FROM condominios WHERE improxyId IS NOT NULL;
