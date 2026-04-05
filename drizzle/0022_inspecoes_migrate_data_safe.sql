-- Migration 0022 (SAFE): Inspecoes - Migrar dados dos campos antigos para novos
-- Fase 2: UPDATE (copiar dados antigos → novos, sem perda de dados)
-- 
-- Mapeamento:
-- categoria → tipoInspecao (com conversão ENUM)
-- entidadeResponsavel → entidadeEmpresa
-- dataInspecao → dataUltimaInspecao (com conversão DATE)
-- dataProxima → dataProximaInspecao (com conversão DATE)
-- Novos campos (tecnico, diasAteProximaInspecao, referenciaRelatorio, numeroCertificado, obrigatoria) 
-- ficam vazios/default até preenchimento manual

-- Atualizar campos mapeados (apenas se ainda não foram preenchidos)
UPDATE `inspecoes` 
SET 
  `entidadeEmpresa` = `entidadeResponsavel`,
  `dataUltimaInspecao` = DATE(`dataInspecao`),
  `dataProximaInspecao` = DATE(`dataProxima`),
  `diasAteProximaInspecao` = CEIL(DATEDIFF(DATE(`dataProxima`), CURDATE())),
  `tipoInspecao` = CASE 
    WHEN `categoria` = 'Gás' THEN 'gas'
    WHEN `categoria` = 'Elevadores' THEN 'elevadores'
    WHEN `categoria` = 'SCIE' THEN 'scie_incendio'
    WHEN `categoria` = 'SCIE/Incêndio' THEN 'scie_incendio'
    WHEN `categoria` = 'Incêndio' THEN 'scie_incendio'
    WHEN `categoria` = 'Eletricidade' THEN 'eletricidade'
    WHEN `categoria` = 'Carregamento VE' THEN 'carregamento_ve'
    WHEN `categoria` = 'AVAC' THEN 'avac_ventilacao'
    WHEN `categoria` = 'AVAC/Ventilação' THEN 'avac_ventilacao'
    WHEN `categoria` = 'Ventilação' THEN 'avac_ventilacao'
    ELSE 'outros'
  END
WHERE `tipoInspecao` IS NULL OR `entidadeEmpresa` IS NULL;

-- NOTA: Campos antigos (categoria, entidadeResponsavel, dataInspecao, dataProxima, validade, estadoAnalise) 
-- serão removidos em migration 0023 (DROP) após validação bem-sucedida.
