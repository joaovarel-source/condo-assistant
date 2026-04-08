CREATE TABLE `fornecedores` (
  `id` varchar(36) NOT NULL PRIMARY KEY,
  `condominioId` int NOT NULL,
  `categoria` varchar(150) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `telefone` varchar(50),
  `email` varchar(255),
  `observacoes` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `fornecedores_categoria_idx` (`categoria`),
  INDEX `fornecedores_condominioId_idx` (`condominioId`),
  FOREIGN KEY (`condominioId`) REFERENCES `condominios` (`id`) ON DELETE CASCADE
);
