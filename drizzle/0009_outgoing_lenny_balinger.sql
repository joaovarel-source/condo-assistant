ALTER TABLE `comunicacoes` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;--> statement-breakpoint
ALTER TABLE `faturacao` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;--> statement-breakpoint
ALTER TABLE `faturacao` ADD `deletedAt` timestamp;--> statement-breakpoint
ALTER TABLE `inspecoes` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;--> statement-breakpoint
ALTER TABLE `inspecoes` ADD `deletedAt` timestamp;--> statement-breakpoint
ALTER TABLE `judicial` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;--> statement-breakpoint
ALTER TABLE `judicial` ADD `deletedAt` timestamp;--> statement-breakpoint
ALTER TABLE `obras` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;--> statement-breakpoint
ALTER TABLE `obras` ADD `deletedAt` timestamp;--> statement-breakpoint
ALTER TABLE `ocorrencias` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;--> statement-breakpoint
ALTER TABLE `propostasDecisao` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;--> statement-breakpoint
ALTER TABLE `sinistros` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;--> statement-breakpoint
ALTER TABLE `sinistros` ADD `deletedAt` timestamp;--> statement-breakpoint
ALTER TABLE `tarefas` ADD `estadoAnalise` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL;