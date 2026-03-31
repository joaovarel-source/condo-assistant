-- Fase 1: Adicionar colunas como nullable (seguro)
ALTER TABLE `condominios` ADD `codigo` varchar(20) DEFAULT '';
ALTER TABLE `condominios` ADD `morada` text;
ALTER TABLE `condominios` ADD `zonas` int;
ALTER TABLE `condominios` ADD `seguroColetivo` boolean DEFAULT false;
ALTER TABLE `condominios` ADD `iban` varchar(50);
ALTER TABLE `condominios` ADD `gestor` varchar(255);
ALTER TABLE `condominios` ADD `inicioExercicio` date;
ALTER TABLE `condominios` ADD `fimExercicio` date;

-- Fase 2: Criar índice único (será preenchido na seed)
ALTER TABLE `condominios` ADD UNIQUE INDEX `idx_codigo_unique` (`codigo`);
