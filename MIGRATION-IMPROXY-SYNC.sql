-- MIGRATION: Sincronizar condominios com Improxy
-- Objetivo: Adicionar improxyCondominioId a condominios para mapeamento correto

-- PASSO 1: Adicionar coluna improxyCondominioId
ALTER TABLE condominios ADD COLUMN improxyCondominioId INT NULL UNIQUE;

-- PASSO 2: Mapear improxyCondominioId baseado em correspondência de dados
-- Se houver improxyCondominios com mesmo codigo, mapear o localCondominioId
UPDATE condominios c
SET improxyCondominioId = (
  SELECT i.id 
  FROM improxyCondominios i 
  WHERE i.codigo = c.codigo 
  AND i.userId = c.userId 
  LIMIT 1
)
WHERE improxyCondominioId IS NULL;

-- PASSO 3: Criar índice para performance
CREATE INDEX idx_improxyCondominioId ON condominios(improxyCondominioId);

-- PASSO 4: Validação - contar registos sincronizados
SELECT 
  COUNT(*) as total_condominios,
  SUM(CASE WHEN improxyCondominioId IS NOT NULL THEN 1 ELSE 0 END) as com_improxy_id,
  SUM(CASE WHEN improxyCondominioId IS NULL THEN 1 ELSE 0 END) as sem_improxy_id
FROM condominios;
