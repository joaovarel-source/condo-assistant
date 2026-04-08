-- Migration 0026: Create quota_extra table
CREATE TABLE IF NOT EXISTS `quota_extra` (
  `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `condominioId` int NOT NULL,
  `descricao` varchar(255) NOT NULL,
  `motivo` text,
  `valorTotal` decimal(12, 2) NOT NULL,
  `valorPorFracao` decimal(12, 2),
  `numeroPrestacoes` int,
  `valorPrestacao` decimal(12, 2),
  `dataInicio` date,
  `dataFim` date,
  `dataAprovacao` date,
  `assembleiaId` int,
  `estado` enum('ativa', 'concluida', 'suspensa', 'anulada') NOT NULL DEFAULT 'ativa',
  `observacoes` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
