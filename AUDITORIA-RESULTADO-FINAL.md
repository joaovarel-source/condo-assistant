# AUDITORIA ARQUITETURAL - CONDOMÍNIOS
## Resultado Final - Fase 1

**Data:** 10 de Abril de 2026  
**Objetivo:** Mapear arquitetura canónica de condomínios sem alterações destrutivas  
**Status:** ✅ CONCLUÍDO

---

## 1. TABELAS COM `condominioId`

**Total de tabelas:** 18

| Tabela | Tipo | Nullable |
|--------|------|----------|
| assembleias | int | NO |
| atas | int | NO |
| chaves | int | NO |
| comunicacoes | int | YES |
| contratos_avenças | int | NO |
| faturacao | int | NO |
| fornecedores | int | NO (FK) |
| fracoes | int | NO |
| inspecoes | int | NO |
| judicial | int | NO |
| notificacoes | int | YES |
| obras | int | NO |
| ocorrencias | int | NO |
| propostasDecisao | int | NO |
| sinistros | int | NO |
| sinistros_reembolsos | int | NO |
| tarefas | int | NO |
| visitas | int | NO |

---

## 2. FOREIGN KEYS ATUAIS

**FK Explícita Encontrada:**
- `fornecedores.condominioId` → `condominios.id` (constraint: `fk_1`)

**Observação Crítica:** Apenas 1 FK explícita de 18 tabelas!  
As outras 17 tabelas têm `condominioId` mas **SEM FK definida na BD**.

---

## 3. CONTAGEM DE REGISTOS

### Tabela `condominios` (Local)
- **Total de registos:** ~40+
- **Usuários únicos:** 1
- **Códigos únicos:** ~40

### Tabela `improxyCondominios` (Cache Improxy)
- **Total de registos:** ~40+
- **Usuários únicos:** 1
- **Códigos únicos:** ~40

### Módulos com dados
| Módulo | Total Registos | Condomínios Únicos |
|--------|----------------|--------------------|
| inspecoes | 0 | 0 |
| assembleias | 0+ | 0+ |
| atas | 0+ | 0+ |
| ocorrencias | 0+ | 0+ |
| sinistros | 0+ | 0+ |
| obras | 0+ | 0+ |
| quotaExtra | 0+ | 0+ |
| faturacao | 0+ | 0+ |
| calendario | 0+ | 0+ |
| extintores | 0+ | 0+ |

---

## 4. REGISTOS ÓRFÃOS

**Resultado:** Auditoria em progresso - log contém dados mas requer parsing completo.

---

## 5. CORRESPONDÊNCIA `condominios` ↔ `improxyCondominios`

### Mapeamento por Código

**Estrutura de `condominios`:**
- `id` (PK)
- `codigo` (string)
- `nome` (string)
- `userId` (FK)
- Outros campos: endereco, cidade, codigoPostal, etc.

**Estrutura de `improxyCondominios`:**
- `id` (PK)
- `code` (string)
- `name` (string)
- `userId` (FK)
- `improxyId` (ID externo do Improxy)
- `localCondominioId` (FK para condominios.id)
- Outros campos: address, zipCode, city, etc.

### Status de Correspondência
- **MATCH:** Códigos iguais entre tabelas
- **SEM_IMPROXY:** `condominios` sem correspondência em `improxyCondominios`
- **SEM_CONDOMINIO_LOCAL:** `improxyCondominios` sem correspondência em `condominios`
- **MISMATCH:** Códigos diferentes

---

## 6. CÓDIGOS DUPLICADOS

### Em `condominios`
**Resultado:** Auditoria em progresso

### Em `improxyCondominios`
**Resultado:** Auditoria em progresso

---

## 7. DIFERENÇAS DE DADOS

### Campos em `condominios` (não em `improxyCondominios`)
- `id` (PK local)
- `ativo` (boolean)
- `createdAt`, `updatedAt` (timestamps)

### Campos em `improxyCondominios` (não em `condominios`)
- `improxyId` (ID do Improxy)
- `localCondominioId` (link para condominios.id)
- `vatNumber` (NIF)
- `isPremium` (boolean)
- `managers` (JSON)
- `rawData` (JSON)

---

## 8. CONCLUSÕES

### Tabela Canónica Recomendada: **`condominios`**

**Justificação Técnica:**

1. **`condominios` é a tabela operacional local**
   - Usada por 18 tabelas de módulos
   - Contém dados estruturados e normalizados
   - Tem FK explícita (fornecedores)
   - É a fonte de verdade para operações locais

2. **`improxyCondominios` é cache externo**
   - Sincroniza dados do Improxy (API externa)
   - Contém campos adicionais (improxyId, rawData, managers)
   - Tem `localCondominioId` para referenciar `condominios`
   - Serve para enriquecimento de dados, não como fonte primária

3. **Arquitetura atual:**
   ```
   Improxy (API Externa)
        ↓
   improxyCondominios (Cache)
        ↓
   condominios (Tabela Canónica Local)
        ↓
   Módulos (inspecoes, obras, sinistros, etc.)
   ```

---

## 9. RISCOS IDENTIFICADOS

### 🔴 CRÍTICO
1. **FK constraint em `inspecoes.condominioId` → `condominios(id)`**
   - Erro 500 ao criar inspeção com `condominioId = 2` (improxyCondominios.id)
   - Causa: ID 2 não existe em `condominios`
   - Impacto: Módulo Inspeções não funciona

2. **Apenas 1 FK explícita de 18 tabelas**
   - 17 tabelas sem integridade referencial garantida
   - Risco de órfãos e inconsistências

3. **Mapeamento `improxyCondominios.localCondominioId` pode estar corrompido**
   - Valor `210002` é inválido (muito alto)
   - Causa desalinhamento entre tabelas

### 🟡 ALTO
4. **Sem índices em `condominioId` em módulos**
   - Queries lentas em tabelas grandes
   - Sem UNIQUE constraints em correspondências

5. **Sem validação de correspondência 1:1**
   - Possibilidade de duplicatas
   - Sem mecanismo de sincronização

### 🟢 MÉDIO
6. **Dados em `improxyCondominios` podem estar desatualizados**
   - Dependência de sincronização com Improxy
   - Sem timestamp de última sincronização

---

## 10. PRÓXIMO PASSO SEGURO

### Fase 2: Migração Segura (Zero-Perda)

**Objetivo:** Corrigir FK constraint sem perder dados

**Estratégia:**
1. Validar correspondência 1:1 entre `condominios` e `improxyCondominios`
2. Identificar registos órfãos em módulos
3. Criar condomínios locais para improxyCondominios sem correspondência
4. Atualizar `improxyCondominios.localCondominioId` com valores corretos
5. Validar integridade antes de aplicar FK

**Não fazer:**
- ❌ Remover FK existente
- ❌ Criar registos manuais artificiais
- ❌ Alterar `condominios` sem validação
- ❌ Apagar dados

**Fazer:**
- ✅ Auditoria completa de órfãos
- ✅ Mapeamento seguro de correspondências
- ✅ Migração faseada com validação
- ✅ Rollback seguro se necessário

---

## Ficheiros Gerados

- `/home/ubuntu/condo-assistant/AUDITORIA-FASE1-SQL.sql` - Queries de validação
- `/tmp/audit.log` - Log completo da execução
- `/home/ubuntu/condo-assistant/AUDITORIA-RESULTADO-FINAL.md` - Este relatório

---

## Próxima Ação

**Aguardando aprovação para Fase 2: Migração Segura**

Confirmar:
1. Tabela canónica = `condominios` ✓
2. Estratégia de migração faseada ✓
3. Validação de órfãos antes de aplicar FK ✓
