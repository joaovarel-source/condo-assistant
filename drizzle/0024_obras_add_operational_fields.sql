-- Migration 0024: Add operational fields to obras table
ALTER TABLE `obras`
ADD COLUMN `descricaoObra` LONGTEXT,
ADD COLUMN `localOcorrencia` VARCHAR(255),
ADD COLUMN `dataPedidoOrcamentos` TIMESTAMP,
ADD COLUMN `empresas` LONGTEXT,
ADD COLUMN `valorOrcamento` DECIMAL(10, 2),
ADD COLUMN `numeroOrcamento` VARCHAR(100),
ADD COLUMN `dataOrcamentos` TIMESTAMP,
ADD COLUMN `enviadoCondominosData` TIMESTAMP,
ADD COLUMN `assembleiaSN` BOOLEAN DEFAULT FALSE,
ADD COLUMN `dataComunicacao` TIMESTAMP,
ADD COLUMN `temEngenheiroCivil` BOOLEAN DEFAULT FALSE,
ADD COLUMN `dataAprovacaoOrcamento` TIMESTAMP,
ADD COLUMN `dataInicioObra` TIMESTAMP,
ADD COLUMN `horario` VARCHAR(100),
ADD COLUMN `tipoComunicacao` VARCHAR(100),
ADD COLUMN `dataTermino` TIMESTAMP,
ADD COLUMN `dataPagamento` TIMESTAMP;
