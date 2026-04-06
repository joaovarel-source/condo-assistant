-- Migration 0023: Add operational fields to sinistros table
-- Adds: localizacao, numeroProcessoSeguradora, dataParticipacao, numeroProcessoPerito, agendamentoPeritagem
--       elementos, diaPedido, diaEnvio, elementosEnviados, email, hora

ALTER TABLE `sinistros`
ADD COLUMN `localizacao` TEXT AFTER `condominioId`,
ADD COLUMN `numeroProcessoSeguradora` VARCHAR(100) AFTER `localizacao`,
ADD COLUMN `dataParticipacao` DATE AFTER `numeroProcessoSeguradora`,
ADD COLUMN `numeroProcessoPerito` VARCHAR(100) AFTER `dataParticipacao`,
ADD COLUMN `agendamentoPeritagem` DATE AFTER `numeroProcessoPerito`,
ADD COLUMN `elementos` TEXT AFTER `agendamentoPeritagem`,
ADD COLUMN `diaPedido` DATE AFTER `elementos`,
ADD COLUMN `diaEnvio` DATE AFTER `diaPedido`,
ADD COLUMN `elementosEnviados` TEXT AFTER `diaEnvio`,
ADD COLUMN `email` VARCHAR(255) AFTER `elementosEnviados`,
ADD COLUMN `hora` VARCHAR(10) AFTER `email`;
