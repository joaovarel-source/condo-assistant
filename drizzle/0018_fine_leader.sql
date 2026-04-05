CREATE TABLE `administracaoInternaContactos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`nome` varchar(255) NOT NULL,
	`contacto` varchar(20),
	`email` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `administracaoInternaContactos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `condominios` MODIFY COLUMN `estado` enum('ativo','inativo','suspenso','arquivado','saiu') DEFAULT 'ativo';