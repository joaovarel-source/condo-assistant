# Estratégia Segura de Migration para Inspecoes + Validação BD

**Data:** 5 de Abril de 2026  
**Status:** Análise Completa + Plano de Ação

---

## 1. ESTADO ATUAL DA BASE DE DADOS

### 1.1 Tabela `condominios`

**Colunas na BD Real (18 colunas):**
```
id, userId, nome, endereco, cidade, codigoPostal, contactoPrincipal, 
emailCondominio, telefonePrincipal, numeroFracoes, dataConstituicao, 
notas, ativo, createdAt, updatedAt, nif, administracaoInterna, estado
```

**Colunas no Schema Drizzle (26 colunas):**
```
+ codigo, morada, zonas, seguroColetivo, iban, gestor, 
  inicioExercicio, fimExercicio
```

**Status Migration 0020:** ❌ **NÃO APLICADA**

**Dados Existentes:** 55 registos de condomínios

---

### 1.2 Tabela `inspecoes`

**Colunas na BD Real (14 colunas):**
```
id, condominioId, categoria, entidadeResponsavel, dataInspecao, 
dataProxima, validade, resultado, observacoes, estado, 
estadoAnalise, deletedAt, createdAt, updatedAt
```

**Colunas no Schema Drizzle (16 colunas):**
```
id, condominioId, tipoInspecao, entidadeEmpresa, tecnico, 
dataUltimaInspecao, dataProximaInspecao, diasAteProximaInspecao, 
resultado, observacoes, estado, referenciaRelatorio, 
numeroCertificado, obrigatoria, deletedAt, createdAt, updatedAt
```

**Status Migration 0017:** ⚠️ **CRIADA MAS COM DROP DESTRUTIVO**

**Dados Existentes:** 0 registos (tabela vazia)

---

## 2. PROBLEMAS IDENTIFICADOS

### 2.1 Migration 0020 (condominios)

**Problema:** Não foi aplicada à BD

**Risco:** Baixo (tabela vazia de dados críticos em colunas novas)

**Solução:** Aplicar em 2 fases:
1. Fase 1: ADD COLUMN (sem UNIQUE INDEX)
2. Fase 2: UNIQUE INDEX (após validar dados existentes)

---

### 2.2 Migration 0017 (inspecoes)

**Problema:** Contém DROP COLUMN destrutivo

```sql
DROP COLUMN `categoria`,
DROP COLUMN `entidadeResponsavel`,
DROP COLUMN `dataInspecao`,
DROP COLUMN `dataProxima`,
DROP COLUMN `validade`,
DROP COLUMN `estadoAnalise`,
```

**Risco:** CRÍTICO - Se houver dados no futuro, serão perdidos

**Solução:** Preparar migration segura com:
1. ADD COLUMN (novos campos)
2. UPDATE (migração de dados antigos → novos)
3. DROP COLUMN (apenas após validação)

---

## 3. MAPEAMENTO DE CAMPOS: ANTIGOS → NOVOS

### Inspecoes - Campos a Mapear

| Campo Antigo | Campo Novo | Mapeamento | Notas |
|--------------|-----------|-----------|-------|
| `categoria` | `tipoInspecao` | Mapear enum: categoria → tipoInspecao ENUM | Requer conversão |
| `entidadeResponsavel` | `entidadeEmpresa` | Cópia direta | Mesmo significado |
| `dataInspecao` | `dataUltimaInspecao` | Cópia direta | Rename lógico |
| `dataProxima` | `dataProximaInspecao` | Cópia direta | Rename lógico |
| `validade` | Não existe | Ignorar | Campo descontinuado |
| `estadoAnalise` | Não existe | Ignorar | Campo descontinuado |
| `resultado` | `resultado` | Sem mudança | Mantém-se igual |
| `observacoes` | `observacoes` | Sem mudança | Mantém-se igual |
| `estado` | `estado` | Sem mudança | Mantém-se igual |

### Novos Campos (sem equivalente antigo)

| Campo Novo | Tipo | Default | Notas |
|-----------|------|---------|-------|
| `tecnico` | VARCHAR(255) | NULL | Novo campo |
| `diasAteProximaInspecao` | INT | NULL | Calculado a partir de dataProximaInspecao |
| `referenciaRelatorio` | VARCHAR(255) | NULL | Novo campo |
| `numeroCertificado` | VARCHAR(100) | NULL | Novo campo |
| `obrigatoria` | BOOLEAN | FALSE | Novo campo |

---

## 4. ESTRATÉGIA DE MIGRATION SEGURA PARA INSPECOES

### Fase 1: Adicionar Novos Campos (SEM DROP)

```sql
-- Migration 0021: Inspecoes - Adicionar novos campos (SAFE)
-- Fase 1: ADD COLUMN (sem perda de dados)

ALTER TABLE `inspecoes` 
ADD COLUMN `tipoInspecao` ENUM('gas', 'elevadores', 'scie_incendio', 'eletricidade', 'carregamento_ve', 'avac_ventilacao', 'outros') AFTER `condominioId`,
ADD COLUMN `entidadeEmpresa` VARCHAR(255) AFTER `tipoInspecao`,
ADD COLUMN `tecnico` VARCHAR(255) AFTER `entidadeEmpresa`,
ADD COLUMN `dataUltimaInspecao` DATE AFTER `tecnico`,
ADD COLUMN `dataProximaInspecao` DATE AFTER `dataUltimaInspecao`,
ADD COLUMN `diasAteProximaInspecao` INT AFTER `dataProximaInspecao`,
ADD COLUMN `referenciaRelatorio` VARCHAR(255) AFTER `observacoes`,
ADD COLUMN `numeroCertificado` VARCHAR(100) AFTER `referenciaRelatorio`,
ADD COLUMN `obrigatoria` BOOLEAN DEFAULT FALSE AFTER `numeroCertificado`;
```

### Fase 2: Migração de Dados (com UPDATE)

```sql
-- Migration 0022: Inspecoes - Migrar dados antigos para novos campos
-- Fase 2: UPDATE (copiar dados antigos → novos)

UPDATE `inspecoes` 
SET 
  `entidadeEmpresa` = `entidadeResponsavel`,
  `dataUltimaInspecao` = DATE(`dataInspecao`),
  `dataProximaInspecao` = DATE(`dataProxima`),
  `diasAteProximaInspecao` = CEIL(DATEDIFF(DATE(`dataProxima`), CURDATE()) / 1),
  `tipoInspecao` = CASE 
    WHEN `categoria` = 'Gás' THEN 'gas'
    WHEN `categoria` = 'Elevadores' THEN 'elevadores'
    WHEN `categoria` = 'SCIE/Incêndio' THEN 'scie_incendio'
    WHEN `categoria` = 'Eletricidade' THEN 'eletricidade'
    WHEN `categoria` = 'Carregamento VE' THEN 'carregamento_ve'
    WHEN `categoria` = 'AVAC/Ventilação' THEN 'avac_ventilacao'
    ELSE 'outros'
  END
WHERE `tipoInspecao` IS NULL;
```

### Fase 3: Remover Campos Antigos (APÓS VALIDAÇÃO)

```sql
-- Migration 0023: Inspecoes - Remover campos antigos (APÓS VALIDAÇÃO)
-- Fase 3: DROP COLUMN (apenas após validar migração bem-sucedida)

ALTER TABLE `inspecoes`
DROP COLUMN `categoria`,
DROP COLUMN `entidadeResponsavel`,
DROP COLUMN `dataInspecao`,
DROP COLUMN `dataProxima`,
DROP COLUMN `validade`,
DROP COLUMN `estadoAnalise`;
```

---

## 5. ESTRATÉGIA PARA MIGRATION 0020 (CONDOMINIOS)

### Fase 1: Adicionar Colunas (SEM UNIQUE INDEX)

```sql
-- Migration 0020 (REVISADO): Condominios - Adicionar colunas faltando
-- Fase 1: ADD COLUMN (sem UNIQUE INDEX até validar dados)

ALTER TABLE `condominios` 
ADD `codigo` varchar(20) DEFAULT '' AFTER `id`,
ADD `morada` text AFTER `nome`,
ADD `zonas` int AFTER `numeroFracoes`,
ADD `seguroColetivo` boolean DEFAULT false AFTER `zonas`,
ADD `iban` varchar(50) AFTER `seguroColetivo`,
ADD `gestor` varchar(255) AFTER `iban`,
ADD `inicioExercicio` date AFTER `gestor`,
ADD `fimExercicio` date AFTER `inicioExercicio`;
```

### Fase 2: Validar Dados e Adicionar UNIQUE INDEX

```sql
-- Após aplicar Fase 1, validar:
-- 1. Não há duplicatas em codigo
-- 2. Todos os registos têm codigo preenchido

-- Depois aplicar:
ALTER TABLE `condominios` 
ADD UNIQUE INDEX `condominios_codigo_unique` (`codigo`);
```

---

## 6. CORREÇÕES TYPESSCRIPT NECESSÁRIAS

### Erro 1: Falta import de `condominios` em routers.ts

**Localização:** `server/routers.ts` linha 151, 188

**Problema:** `condominios` não está importado

**Solução:** Adicionar ao import (linha 5):
```typescript
import { ocorrencias, condominios } from "../drizzle/schema";
```

**Status:** ✅ Já está no ficheiro (linha 5)

### Erro 2: Falta import de `isNull` em modulos-router.ts

**Localização:** `server/routers/modulos-router.ts` linha 261

**Problema:** `isNull` não está importado de `drizzle-orm`

**Solução:** Adicionar ao import:
```typescript
import { isNull } from "drizzle-orm";
```

---

## 7. PLANO DE AÇÃO RECOMENDADO

### Passo 1: Corrigir Erros TypeScript
- [ ] Verificar imports em `server/routers.ts`
- [ ] Adicionar `isNull` em `server/routers/modulos-router.ts`
- [ ] Executar `pnpm build` para confirmar sem erros

### Passo 2: Aplicar Migration 0020 (Condominios)
- [ ] Aplicar apenas ADD COLUMN (sem UNIQUE INDEX)
- [ ] Validar estrutura da tabela após migration
- [ ] Confirmar 55 registos ainda existem

### Passo 3: Preparar Migrations Seguras para Inspecoes
- [ ] Criar migration 0021 (ADD COLUMN novos campos)
- [ ] Criar migration 0022 (UPDATE dados antigos → novos)
- [ ] Criar migration 0023 (DROP COLUMN antigos)
- [ ] **NÃO aplicar ainda** - aguardar validação

### Passo 4: Atualizar Schema Drizzle
- [ ] Manter schema.ts com todos os campos (antigos + novos)
- [ ] Comentar campos antigos para deprecação futura
- [ ] Gerar nova migration se necessário

### Passo 5: Testar Fluxo Completo
- [ ] Criar novo registo de inspeção com novos campos
- [ ] Verificar se dados são gravados corretamente
- [ ] Validar cálculo automático de `diasAteProximaInspecao`

---

## 8. RISCO ANALYSIS

| Migration | Risco | Impacto | Mitigação |
|-----------|-------|--------|-----------|
| 0020 (condominios ADD) | Baixo | Nenhum (colunas novas) | Aplicar sem UNIQUE INDEX |
| 0020 (UNIQUE INDEX) | Médio | Rejeita duplicatas | Validar dados antes |
| 0021 (inspecoes ADD) | Baixo | Nenhum (colunas novas) | Aplicar com segurança |
| 0022 (inspecoes UPDATE) | Médio | Dados podem não mapear | Validar mapeamento |
| 0023 (inspecoes DROP) | CRÍTICO | Perda de dados | **Aplicar APENAS após validação** |

---

## 9. PRÓXIMOS PASSOS

1. ✅ **Análise Completa** - CONCLUÍDA
2. ⏳ **Corrigir Erros TS** - AGUARDANDO
3. ⏳ **Aplicar Migration 0020** - AGUARDANDO CONFIRMAÇÃO DO UTILIZADOR
4. ⏳ **Aplicar Migrations 0021-0022** - AGUARDANDO VALIDAÇÃO
5. ⏳ **Validar Dados** - AGUARDANDO
6. ⏳ **Aplicar Migration 0023** - APENAS APÓS VALIDAÇÃO

---

## 10. FICHEIROS AFETADOS

| Ficheiro | Ação | Status |
|----------|------|--------|
| `drizzle/0020_fix_condominios_columns.sql` | Revisar (remover UNIQUE INDEX) | ⏳ |
| `drizzle/0021_inspecoes_add_columns.sql` | Criar (ADD COLUMN) | ⏳ |
| `drizzle/0022_inspecoes_migrate_data.sql` | Criar (UPDATE) | ⏳ |
| `drizzle/0023_inspecoes_drop_old_columns.sql` | Criar (DROP) | ⏳ |
| `drizzle/schema.ts` | Atualizar (comentar antigos) | ⏳ |
| `server/routers.ts` | Verificar imports | ⏳ |
| `server/routers/modulos-router.ts` | Adicionar `isNull` | ⏳ |

---

**Documento Preparado Por:** Manus Agent  
**Versão:** 1.0  
**Data:** 5 de Abril de 2026
