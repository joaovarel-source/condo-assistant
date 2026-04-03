-- Expand inspecoes table with 11 operational fields and 7 inspection types
ALTER TABLE `inspecoes` 
DROP COLUMN `categoria`,
DROP COLUMN `entidadeResponsavel`,
DROP COLUMN `dataInspecao`,
DROP COLUMN `dataProxima`,
DROP COLUMN `validade`,
DROP COLUMN `estadoAnalise`,
ADD COLUMN `tipoInspecao` ENUM('gas', 'elevadores', 'scie_incendio', 'eletricidade', 'carregamento_ve', 'avac_ventilacao', 'outros') NOT NULL AFTER `condominioId`,
ADD COLUMN `entidadeEmpresa` VARCHAR(255) AFTER `tipoInspecao`,
ADD COLUMN `tecnico` VARCHAR(255) AFTER `entidadeEmpresa`,
ADD COLUMN `dataUltimaInspecao` DATE AFTER `tecnico`,
ADD COLUMN `dataProximaInspecao` DATE AFTER `dataUltimaInspecao`,
ADD COLUMN `diasAteProximaInspecao` INT AFTER `dataProximaInspecao`,
ADD COLUMN `referenciaRelatorio` VARCHAR(255) AFTER `observacoes`,
ADD COLUMN `numeroCertificado` VARCHAR(100) AFTER `referenciaRelatorio`,
ADD COLUMN `obrigatoria` BOOLEAN DEFAULT FALSE AFTER `numeroCertificado`;
