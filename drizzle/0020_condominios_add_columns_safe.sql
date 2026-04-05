-- Migration 0020 (SAFE): Adicionar colunas faltando à tabela condominios
-- Fase 1: ADD COLUMN (sem UNIQUE INDEX até validar dados)
-- Estas colunas existem no schema Drizzle mas nunca foram migradas para a BD real
-- 
-- Colunas na BD real (antes): userId, nome, endereco, cidade, codigoPostal, contactoPrincipal, 
--                              emailCondominio, telefonePrincipal, numeroFracoes, dataConstituicao, 
--                              notas, ativo, createdAt, updatedAt, nif, administracaoInterna, estado
-- Colunas FALTANDO: codigo, morada, zonas, seguroColetivo, iban, gestor, inicioExercicio, fimExercicio

ALTER TABLE `condominios` ADD `codigo` varchar(20) DEFAULT '' AFTER `id`;
ALTER TABLE `condominios` ADD `morada` text AFTER `nome`;
ALTER TABLE `condominios` ADD `zonas` int AFTER `numeroFracoes`;
ALTER TABLE `condominios` ADD `seguroColetivo` boolean DEFAULT false AFTER `zonas`;
ALTER TABLE `condominios` ADD `iban` varchar(50) AFTER `seguroColetivo`;
ALTER TABLE `condominios` ADD `gestor` varchar(255) AFTER `iban`;
ALTER TABLE `condominios` ADD `inicioExercicio` date AFTER `gestor`;
ALTER TABLE `condominios` ADD `fimExercicio` date AFTER `inicioExercicio`;

-- NOTA: UNIQUE INDEX em `codigo` será adicionado em fase posterior após validar dados existentes
-- Para adicionar depois: ALTER TABLE `condominios` ADD UNIQUE INDEX `condominios_codigo_unique` (`codigo`);
