CREATE TABLE `improxyCondominios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`improxyId` int NOT NULL,
	`code` varchar(50),
	`name` varchar(500) NOT NULL,
	`vatNumber` varchar(50),
	`address` text,
	`zipCode` varchar(20),
	`city` varchar(100),
	`isPremium` boolean DEFAULT false,
	`managers` json,
	`rawData` json,
	`localCondominioId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `improxyCondominios_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `improxyOcorrencias` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`improxyId` int NOT NULL,
	`improxyCondominioId` int,
	`subject` varchar(500),
	`description` text,
	`typeDescription` varchar(255),
	`startDate` timestamp,
	`closeDate` timestamp,
	`reportedBy` json,
	`rawData` json,
	`localOcorrenciaId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `improxyOcorrencias_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `syncLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`provider` varchar(50) NOT NULL,
	`status` enum('success','error','partial') DEFAULT 'success',
	`totalItems` int DEFAULT 0,
	`newItems` int DEFAULT 0,
	`updatedItems` int DEFAULT 0,
	`errorMessage` text,
	`details` json,
	`duration` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `syncLog_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`settingKey` varchar(100) NOT NULL,
	`settingValue` text,
	`encrypted` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userSettings_id` PRIMARY KEY(`id`)
);
