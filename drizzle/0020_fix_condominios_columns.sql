-- Migration 0020: Adicionar colunas faltando à tabela condominios
-- Estas colunas existem no schema Drizzle mas nunca foram migradas para a BD real
-- Colunas na BD real (migration 0003): userId, nome, endereco, cidade, codigoPostal, contactoPrincipal, emailCondominio, telefonePrincipal, numeroFracoes, dataConstituicao, notas, ativo, createdAt, updatedAt
-- Colunas adicionadas em 0012: nif, administracaoInterna, estado
-- Colunas FALTANDO: codigo, morada, zonas, seguroColetivo, iban, gestor, inicioExercicio, fimExercicio

ALTER TABLE `condominios` ADD `codigo` varchar(20) NOT NULL DEFAULT '';--> statement-breakpoint
ALTER TABLE `condominios` ADD `morada` text;--> statement-breakpoint
ALTER TABLE `condominios` ADD `zonas` int;--> statement-breakpoint
ALTER TABLE `condominios` ADD `seguroColetivo` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `condominios` ADD `iban` varchar(50);--> statement-breakpoint
ALTER TABLE `condominios` ADD `gestor` varchar(255);--> statement-breakpoint
ALTER TABLE `condominios` ADD `inicioExercicio` date;--> statement-breakpoint
ALTER TABLE `condominios` ADD `fimExercicio` date;--> statement-breakpoint
ALTER TABLE `condominios` ADD UNIQUE INDEX `condominios_codigo_unique` (`codigo`);
