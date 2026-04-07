-- Migration 0025: Add operational fields to faturacao table
-- Adds 9 new fields for banking, access, suppliers, contacts, and balance management

ALTER TABLE `faturacao`
ADD COLUMN `banco` VARCHAR(255) NULL AFTER `condominioId`,
ADD COLUMN `codigoEmpresa` VARCHAR(100) NULL AFTER `banco`,
ADD COLUMN `codigoUtilizador` VARCHAR(100) NULL AFTER `codigoEmpresa`,
ADD COLUMN `password` TEXT NULL AFTER `codigoUtilizador`,
ADD COLUMN `token` TEXT NULL AFTER `password`,
ADD COLUMN `fornecedores` TEXT NULL AFTER `token`,
ADD COLUMN `contactosAdministracao` TEXT NULL AFTER `fornecedores`,
ADD COLUMN `saldoData` TEXT NULL AFTER `contactosAdministracao`;
