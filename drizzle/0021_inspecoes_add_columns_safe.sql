-- Migration 0021 (SAFE): Inspecoes - Adicionar novos campos
-- Fase 1: ADD COLUMN (sem DROP, sem perda de dados)
-- 
-- Campos antigos (na BD): id, condominioId, categoria, entidadeResponsavel, dataInspecao, 
--                         dataProxima, validade, resultado, observacoes, estado, 
--                         estadoAnalise, deletedAt, createdAt, updatedAt
-- 
-- Campos novos a adicionar: tipoInspecao, entidadeEmpresa, tecnico, dataUltimaInspecao, 
--                           dataProximaInspecao, diasAteProximaInspecao, referenciaRelatorio, 
--                           numeroCertificado, obrigatoria

ALTER TABLE `inspecoes` ADD COLUMN `tipoInspecao` ENUM('gas', 'elevadores', 'scie_incendio', 'eletricidade', 'carregamento_ve', 'avac_ventilacao', 'outros') AFTER `condominioId`;
ALTER TABLE `inspecoes` ADD COLUMN `entidadeEmpresa` VARCHAR(255) AFTER `tipoInspecao`;
ALTER TABLE `inspecoes` ADD COLUMN `tecnico` VARCHAR(255) AFTER `entidadeEmpresa`;
ALTER TABLE `inspecoes` ADD COLUMN `dataUltimaInspecao` DATE AFTER `tecnico`;
ALTER TABLE `inspecoes` ADD COLUMN `dataProximaInspecao` DATE AFTER `dataUltimaInspecao`;
ALTER TABLE `inspecoes` ADD COLUMN `diasAteProximaInspecao` INT AFTER `dataProximaInspecao`;
ALTER TABLE `inspecoes` ADD COLUMN `referenciaRelatorio` VARCHAR(255) AFTER `observacoes`;
ALTER TABLE `inspecoes` ADD COLUMN `numeroCertificado` VARCHAR(100) AFTER `referenciaRelatorio`;
ALTER TABLE `inspecoes` ADD COLUMN `obrigatoria` BOOLEAN DEFAULT FALSE AFTER `numeroCertificado`;

-- NOTA: Campos antigos (categoria, entidadeResponsavel, dataInspecao, dataProxima, validade, estadoAnalise) 
-- serão mantidos até migration 0023 (DROP) após validação bem-sucedida da migração de dados.
