ALTER TABLE `condominios` ADD `nif` varchar(20);--> statement-breakpoint
ALTER TABLE `condominios` ADD `administracaoInterna` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `condominios` ADD `estado` enum('ativo','inativo','suspenso') DEFAULT 'ativo';