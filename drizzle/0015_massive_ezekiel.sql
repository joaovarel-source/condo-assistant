CREATE TABLE `extintores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`validaAte` date NOT NULL,
	`diasAteProximaInspecao` int,
	`tipo` varchar(255),
	`empresa` varchar(255),
	`contactos` text,
	`observacoes` text,
	`tecnico` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deletedAt` timestamp,
	CONSTRAINT `extintores_id` PRIMARY KEY(`id`)
);
