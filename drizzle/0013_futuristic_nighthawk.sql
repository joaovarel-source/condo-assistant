-- Migration 0013: futuristic_nighthawk (RECUPERADO)
--
-- Este ficheiro foi reconstruído em 2026-04-26 a partir do diff dos
-- snapshots 0012_snapshot.json -> 0013_snapshot.json. O ficheiro
-- original existia (idx 13 no _journal.json) mas foi apagado.
--
-- Acção: adiciona 8 colunas a `condominios`:
--   codigo (varchar(20) NOT NULL DEFAULT '')
--   morada (text)
--   zonas (int)
--   seguroColetivo (boolean DEFAULT false)
--   iban (varchar(50))
--   gestor (varchar(255))
--   inicioExercicio (date)
--   fimExercicio (date)
--
-- IMPORTANTE: Este conjunto de colunas é o MESMO que as migrações órfãs
-- 0020_condominios_add_columns_safe.sql tentavam adicionar. Se a 0013
-- for aplicada, as 0020_* tornam-se redundantes (são absorvidas).
--
-- IDEMPOTENTE: cada ADD COLUMN é envolvido num check via
-- information_schema. Seguro re-executar mesmo que algumas colunas
-- já existam (cenário comum: BD que recebeu a 0020_safe à mão).

-- ========================================
-- condominios.codigo (add)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'condominios' AND column_name = 'codigo');
--> statement-breakpoint
SET @sql := IF(@col_exists = 0, 'ALTER TABLE `condominios` ADD COLUMN `codigo` VARCHAR(20) NOT NULL DEFAULT '''' AFTER `id`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- condominios.morada (add)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'condominios' AND column_name = 'morada');
--> statement-breakpoint
SET @sql := IF(@col_exists = 0, 'ALTER TABLE `condominios` ADD COLUMN `morada` TEXT AFTER `nome`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- condominios.zonas (add)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'condominios' AND column_name = 'zonas');
--> statement-breakpoint
SET @sql := IF(@col_exists = 0, 'ALTER TABLE `condominios` ADD COLUMN `zonas` INT AFTER `numeroFracoes`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- condominios.seguroColetivo (add)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'condominios' AND column_name = 'seguroColetivo');
--> statement-breakpoint
SET @sql := IF(@col_exists = 0, 'ALTER TABLE `condominios` ADD COLUMN `seguroColetivo` BOOLEAN DEFAULT FALSE AFTER `zonas`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- condominios.iban (add)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'condominios' AND column_name = 'iban');
--> statement-breakpoint
SET @sql := IF(@col_exists = 0, 'ALTER TABLE `condominios` ADD COLUMN `iban` VARCHAR(50) AFTER `seguroColetivo`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
---> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- condominios.gestor (add)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'condominios' AND column_name = 'gestor');
--> statement-breakpoint
SET @sql := IF(@col_exists = 0, 'ALTER TABLE `condominios` ADD COLUMN gestor` VARCHAR(255) AFTER `iban`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- condominios.inicioExercicio (add)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'condominios' AND column_name = 'inicioExercicio');
--> statement-breakpoint
SET @sql := IF(@col_exists = 0, 'ALTER TABLE `condominios` ADD COLUMN `inicioExercicio` DATE AFTER `gestor`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- condominios.fimExercicio (add)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'condominios' AND column_name = 'fimExercicio');
--> statement-breakpoint
SET @sql := IF(@col_exists = 0, 'ALTER TABLE `condominios` ADD COLUMN `fimExercicio` DATE AFTER `inicioExercicio`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
---> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
