CREATE TABLE `chaves` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`descricao` varchar(255) NOT NULL,
	`localizacao` varchar(255),
	`responsavel` varchar(255),
	`estado` enum('disponivel','emprestada','perdida','danificada') DEFAULT 'disponivel',
	`dataEntrada` timestamp DEFAULT (now()),
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chaves_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `visitas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`visitante` varchar(255) NOT NULL,
	`motivo` varchar(255),
	`dataVisita` timestamp NOT NULL,
	`horaEntrada` varchar(10),
	`horaSaida` varchar(10),
	`responsavel` varchar(255),
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `visitas_id` PRIMARY KEY(`id`)
);
