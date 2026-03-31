ALTER TABLE `condominios` ADD `codigo` varchar(20) NOT NULL;--> statement-breakpoint
ALTER TABLE `condominios` ADD `morada` text;--> statement-breakpoint
ALTER TABLE `condominios` ADD `zonas` int;--> statement-breakpoint
ALTER TABLE `condominios` ADD `seguroColetivo` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `condominios` ADD `iban` varchar(50);--> statement-breakpoint
ALTER TABLE `condominios` ADD `gestor` varchar(255);--> statement-breakpoint
ALTER TABLE `condominios` ADD `inicioExercicio` date;--> statement-breakpoint
ALTER TABLE `condominios` ADD `fimExercicio` date;--> statement-breakpoint
ALTER TABLE `condominios` ADD CONSTRAINT `condominios_codigo_unique` UNIQUE(`codigo`);