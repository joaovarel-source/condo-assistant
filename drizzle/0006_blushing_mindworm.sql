-- Migration 0006: blushing_mindworm (RECUPERADO)
--
-- Este ficheiro foi reconstruído em 2026-04-26 a partir do diff dos
-- snapshots 0005_snapshot.json -> 0006_snapshot.json. O ficheiro
-- original existia (está referenciado em drizzle/meta/_journal.json
-- com idx 6) mas foi apagado em algum momento da história do projeto.
--
-- Acção: remove duas colunas adicionadas em 0005 (estadoAnalise, origem)
-- de `comunicacoes` e `ocorrencias`. Estas colunas voltam a existir
-- mais tarde (re-adicionadas em 0009) mas com definição diferente
-- (state-machine), por isso não há perda de dados a longo prazo.
--
-- IDEMPOTENTE: cada DROP é envolvido num check via information_schema,
-- pelo que é seguro re-executar mesmo se as colunas já tiverem sido
-- removidas (acontece se a BD foi mantida em produção sem este
-- ficheiro presente).

-- ========================================
-- comunicacoes.estadoAnalise (drop)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'comunicacoes' AND column_name = 'estadoAnalise');
--> statement-breakpoint
SET @sql := IF(@col_exists > 0, 'ALTER TABLE `comunicacoes` DROP COLUMN `estadoAnalise`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- comunicacoes.origem (drop)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'comunicacoes' AND column_name = 'origem');
--> statement-breakpoint
SET @sql := IF(@col_exists > 0, 'ALTER TABLE `comunicacoes` DROP COLUMN `origem`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- ocorrencias.estadoAnalise (drop)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'ocorrencias' AND column_name = 'estadoAnalise');
--> statement-breakpoint
SET @sql := IF(@col_exists > 0, 'ALTER TABLE `ocorrencias` DROP COLUMN `estadoAnalise`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
--> statement-breakpoint

-- ========================================
-- ocorrencias.origem (drop)
-- ========================================
SET @col_exists := (SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'ocorrencias' AND column_name = 'origem');
--> statement-breakpoint
SET @sql := IF(@col_exists > 0, 'ALTER TABLE `ocorrencias` DROP COLUMN `origem`', 'SELECT 0');
--> statement-breakpoint
PREPARE stmt FROM @sql;
--> statement-breakpoint
EXECUTE stmt;
--> statement-breakpoint
DEALLOCATE PREPARE stmt;
