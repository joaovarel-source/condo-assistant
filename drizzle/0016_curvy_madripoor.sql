CREATE TABLE `ocorrenciaAnexos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ocorrenciaId` int NOT NULL,
	`nomeFicheiro` varchar(255) NOT NULL,
	`url` text NOT NULL,
	`tipoMime` varchar(100),
	`tamanho` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ocorrenciaAnexos_id` PRIMARY KEY(`id`)
);
