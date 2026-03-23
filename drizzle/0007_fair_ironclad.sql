CREATE TABLE `assembleias` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`dataAssembleia` timestamp NOT NULL,
	`hora` varchar(10),
	`local` varchar(255),
	`tipoReuniao` varchar(100),
	`ordemTrabalhos` text,
	`observacoes` text,
	`estado` enum('agendada','realizada','cancelada') DEFAULT 'agendada',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `assembleias_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `atas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assembleiaId` int,
	`condominioId` int NOT NULL,
	`dataAta` timestamp,
	`estadoAta` enum('rascunho','enviada','assinada','concluida') DEFAULT 'rascunho',
	`dataEnvio` timestamp,
	`dataAssinatura` timestamp,
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `atas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contratos_avenças` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`fornecedor` varchar(255) NOT NULL,
	`tipoServico` varchar(255),
	`valor` decimal(10,2),
	`periodicidade` varchar(100),
	`dataInicio` timestamp,
	`dataFim` timestamp,
	`renovacao` varchar(100),
	`observacoes` text,
	`estado` enum('ativo','inativo','cancelado') DEFAULT 'ativo',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contratos_avenças_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `faturacao` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`fornecedor` varchar(255) NOT NULL,
	`descricao` text,
	`dataDocumento` timestamp,
	`valor` decimal(10,2),
	`estadoPagamento` enum('pendente','pago','cancelado') DEFAULT 'pendente',
	`referencia` varchar(100),
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `faturacao_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inspecoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`categoria` varchar(100) NOT NULL,
	`entidadeResponsavel` varchar(255),
	`dataInspecao` timestamp,
	`dataProxima` timestamp,
	`validade` varchar(50),
	`resultado` varchar(100),
	`observacoes` text,
	`estado` enum('pendente','concluida','com_problemas') DEFAULT 'pendente',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inspecoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `judicial` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`tipoProcesso` varchar(255),
	`entidade` varchar(255),
	`descricao` text,
	`dataAbertura` timestamp,
	`estado` enum('aberto','em_curso','resolvido','fechado') DEFAULT 'aberto',
	`valor` decimal(10,2),
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `judicial_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `obras` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`descricao` text NOT NULL,
	`localIntervencao` varchar(255),
	`dataRegisto` timestamp DEFAULT (now()),
	`estado` enum('proposta','aprovada','em_execucao','concluida','cancelada') DEFAULT 'proposta',
	`orcamento` decimal(10,2),
	`empresa` varchar(255),
	`adjudicado` boolean DEFAULT false,
	`dataAdjudicacao` timestamp,
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `obras_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sinistros` (
	`id` int AUTO_INCREMENT NOT NULL,
	`condominioId` int NOT NULL,
	`dataSinistro` timestamp,
	`tipoSinistro` varchar(255),
	`descricao` text,
	`seguradora` varchar(255),
	`numeroProcesso` varchar(100),
	`estado` enum('aberto','em_analise','resolvido','fechado') DEFAULT 'aberto',
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sinistros_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sinistros_reembolsos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sinistroId` int,
	`condominioId` int NOT NULL,
	`dataReembolso` timestamp,
	`valor` decimal(10,2),
	`estado` enum('pendente','recebido','cancelado') DEFAULT 'pendente',
	`observacoes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sinistros_reembolsos_id` PRIMARY KEY(`id`)
);
