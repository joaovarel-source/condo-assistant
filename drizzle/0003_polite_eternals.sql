CREATE TABLE `categoriasComunicacao` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(100) NOT NULL,
	`descricao` text,
	`cor` varchar(7),
	`icone` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categoriasComunicacao_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `comunicacoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`condominioId` int,
	`fracao` varchar(50),
	`categoriaId` int,
	`assunto` varchar(500) NOT NULL,
	`corpo` text,
	`remetente` varchar(255),
	`destinatario` varchar(255),
	`tipo` enum('email_recebido','email_enviado','nota_interna') DEFAULT 'email_recebido',
	`urgencia` enum('baixa','media','alta','critica') DEFAULT 'media',
	`status` enum('nao_lido','lido','respondido','arquivado') DEFAULT 'nao_lido',
	`gmailId` varchar(255),
	`informacoesExtraidas` json,
	`dataRecepcao` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `comunicacoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `condominios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`nome` varchar(255) NOT NULL,
	`endereco` text,
	`cidade` varchar(100),
	`codigoPostal` varchar(20),
	`contactoPrincipal` varchar(255),
	`emailCondominio` varchar(255),
	`telefonePrincipal` varchar(20),
	`numeroFracoes` int,
	`dataConstituicao` timestamp,
	`notas` text,
	`ativo` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `condominios_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fracoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`numero` varchar(50) NOT NULL,
	`andar` varchar(20),
	`proprietario` varchar(255),
	`email` varchar(255),
	`telefone` varchar(20),
	`quotaParte` decimal(10,2),
	`notas` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fracoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `historicoAcoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`acao` varchar(255) NOT NULL,
	`descricao` text,
	`tipoEntidade` varchar(50),
	`idEntidade` int,
	`dadosAntes` json,
	`dadosDepois` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `historicoAcoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notificacoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`titulo` varchar(255) NOT NULL,
	`mensagem` text,
	`tipo` enum('info','aviso','erro','sucesso') DEFAULT 'info',
	`lido` boolean DEFAULT false,
	`arquivado` boolean DEFAULT false,
	`condominioId` int,
	`ocorrenciaId` int,
	`comunicacaoId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notificacoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `oauthTokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`provider` varchar(50) NOT NULL,
	`accessToken` text NOT NULL,
	`refreshToken` text,
	`expiresAt` timestamp,
	`scope` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `oauthTokens_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ocorrencias` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`condominioId` int NOT NULL,
	`fracao` varchar(50),
	`titulo` varchar(255) NOT NULL,
	`descricao` text,
	`tipo` enum('obra','quota','reclamacao','fornecedor','assembleia','outro') DEFAULT 'outro',
	`urgencia` enum('baixa','media','alta','critica') DEFAULT 'media',
	`status` enum('aberta','em_progresso','resolvida','cancelada') DEFAULT 'aberta',
	`dataAbertura` timestamp DEFAULT (now()),
	`dataResolucao` timestamp,
	`responsavel` varchar(255),
	`comunicacaoRelacionada` int,
	`notas` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ocorrencias_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `propostasDecisao` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`condominioId` int NOT NULL,
	`ocorrenciaId` int,
	`titulo` varchar(255) NOT NULL,
	`descricao` text,
	`proposta` text NOT NULL,
	`raciocinio` text,
	`status` enum('pendente','aceite','rejeitada','editada') DEFAULT 'pendente',
	`dataGeracao` timestamp DEFAULT (now()),
	`dataAccao` timestamp,
	`notas` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `propostasDecisao_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tarefas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`condominioId` int NOT NULL,
	`titulo` varchar(255) NOT NULL,
	`descricao` text,
	`prioridade` enum('baixa','media','alta','critica') DEFAULT 'media',
	`status` enum('aberta','em_progresso','concluida','cancelada') DEFAULT 'aberta',
	`dataVencimento` timestamp,
	`dataAlerta` timestamp,
	`ocorrenciaRelacionada` int,
	`comunicacaoRelacionada` int,
	`notas` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tarefas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `templatesComunicacao` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`nome` varchar(255) NOT NULL,
	`descricao` text,
	`categoria` varchar(100),
	`conteudo` text NOT NULL,
	`variaveisDisponiveis` json,
	`ativo` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `templatesComunicacao_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
