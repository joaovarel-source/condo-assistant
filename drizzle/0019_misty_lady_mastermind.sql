DROP TABLE `administracaoInternaContactos`;--> statement-breakpoint
ALTER TABLE `condominios` MODIFY COLUMN `estado` enum('ativo','inativo','suspenso') DEFAULT 'ativo';