ALTER TABLE `ocorrencias` ADD `estadoExecucao` enum('pendente','em_curso','finalizada') DEFAULT 'pendente';--> statement-breakpoint
ALTER TABLE `ocorrencias` ADD `prazoConclusao` timestamp;--> statement-breakpoint
ALTER TABLE `ocorrencias` ADD `dataConclusaoReal` timestamp;--> statement-breakpoint
ALTER TABLE `ocorrencias` ADD `observacoesExecucao` text;