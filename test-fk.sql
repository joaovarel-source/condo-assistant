-- Check if condominio with id=2 exists
SELECT COUNT(*) as count_condo_2 FROM condominios WHERE id = 2;

-- Check the improxyCondominios with id=2
SELECT id, improxyId, localCondominioId FROM improxyCondominios WHERE id = 2;

-- Check all FK constraints on inspecoes
SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_NAME = 'inspecoes' AND COLUMN_NAME = 'condominioId';
