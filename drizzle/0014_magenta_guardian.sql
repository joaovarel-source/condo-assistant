ALTER TABLE `assembleias` ADD `diasAteAssembleia` int;--> statement-breakpoint
ALTER TABLE `assembleias` ADD `dataEntregaAta` timestamp;--> statement-breakpoint
ALTER TABLE `assembleias` ADD `diasAteEntregaAta` int;--> statement-breakpoint
ALTER TABLE `assembleias` ADD `envioConvocatoria` varchar(50);--> statement-breakpoint
ALTER TABLE `assembleias` ADD `envioCartas` varchar(50);--> statement-breakpoint
ALTER TABLE `assembleias` ADD `linksAcesso` text;--> statement-breakpoint
ALTER TABLE `assembleias` ADD `atasEnviadasEmail` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `assembleias` ADD `atasEnviadasCarta` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `assembleias` ADD `notas` text;--> statement-breakpoint
ALTER TABLE `assembleias` ADD `presidiu` varchar(255);