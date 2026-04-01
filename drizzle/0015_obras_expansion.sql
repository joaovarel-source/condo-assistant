-- Migration 0015: Expandir tabela obras com 21 campos operacionais
ALTER TABLE `obras` 
  RENAME COLUMN `localIntervencao` TO `localOcorrencia`,
  RENAME COLUMN `descricao` TO `descricaoObra`,
  RENAME COLUMN `orcamento` TO `valorOrcamento`,
  RENAME COLUMN `empresa` TO `empresas`,
  DROP COLUMN `adjudicado`,
  DROP COLUMN `dataAdjudicacao`,
  DROP COLUMN `dataRegisto`;

ALTER TABLE `obras` 
  ADD `dataPedidoOrcamentos` timestamp,
  ADD `numeroOrcamento` varchar(100),
  ADD `dataOrcamentos` timestamp,
  ADD `enviadoCondominosData` timestamp,
  ADD `assembleiaSN` boolean DEFAULT false,
  ADD `dataComunicacao` timestamp,
  ADD `temEngenheiroCivil` boolean DEFAULT false,
  ADD `dataAprovacaoOrcamento` timestamp,
  ADD `dataInicioObra` timestamp,
  ADD `horario` varchar(100),
  ADD `tipoComunicacao` varchar(100),
  ADD `dataTermino` timestamp,
  ADD `dataPagamento` timestamp,
  ADD `obs` text;
