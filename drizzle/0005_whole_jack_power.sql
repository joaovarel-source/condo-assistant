ALTER TABLE `comunicacoes` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa';--> statement-breakpoint
ALTER TABLE `comunicacoes` ADD `origem` enum('manual','importado') DEFAULT 'manual';--> statement-breakpoint
ALTER TABLE `ocorrencias` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa';--> statement-breakpoint
ALTER TABLE `ocorrencias` ADD `origem` enum('manual','importado') DEFAULT 'manual';