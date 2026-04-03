# Status do Módulo Inspeções - Fase de Testes Preparatória

## ✅ O QUE FICOU PRONTO (Sem Depender da Migration 0017)

### 1. Backend - Procedures tRPC Completas
**Ficheiro:** `server/routers/modulos-router.ts` (linhas 203-287)

Implementadas 5 procedures com validação Zod:
- **listar**: Lista todas as inspeções
- **obterPorId**: Obtém inspeção específica por ID
- **criar**: Insere nova inspeção com cálculo automático de `diasAteProximaInspecao`
  - Campos obrigatórios: `condominioId`, `tipoInspecao`
  - Campos opcionais: `entidadeEmpresa`, `tecnico`, `dataUltimaInspecao`, `dataProximaInspecao`, `estado`, `resultado`, `observacoes`, `referenciaRelatorio`, `numeroCertificado`, `obrigatoria`
  - Enums validados:
    - `tipoInspecao`: gas, elevadores, scie_incendio, eletricidade, carregamento_ve, avac_ventilacao, outros
    - `estado`: pendente, concluida, com_problemas

- **atualizar**: Atualiza campos e recalcula `diasAteProximaInspecao` se `dataProximaInspecao` mudar
- **deletar**: Remove inspeção da BD

### 2. Frontend - Interface Completa
**Ficheiro:** `client/src/pages/Inspecoes.tsx`

Implementado:
- Formulário em dialog com validação Zod
- Campos organizados em 4 seções:
  1. **Dados Base**: Condomínio, Tipo, Entidade, Técnico
  2. **Datas**: Data Última Inspeção, Data Próxima Inspeção
  3. **Estado e Resultado**: Estado, Obrigatória, Resultado
  4. **Documentação**: Referência Relatório, Número Certificado
  5. **Observações**

- Listagem com:
  - Pesquisa por tipo, técnico, empresa
  - Cards com informações resumidas
  - Badges de estado e obrigatoriedade
  - Indicadores visuais de urgência (cores baseadas em dias até próxima inspeção)
  - Botões de editar e eliminar

- Mutações:
  - `criar`: Insere nova inspeção
  - `atualizar`: Edita inspeção existente
  - `deletar`: Remove inspeção com confirmação

### 3. Integração com Calendário
**Ficheiro:** `server/calendar-events.ts` (linhas 89-126)

Implementado:
- Eventos de inspeção aparecem no calendário usando `dataProximaInspecao` como data principal
- Título formatado: `{Tipo de Inspeção} - {Empresa}`
- Descrição: `Técnico: {nome} | Dias até inspeção: {dias}`
- Urgência marcada como "alta" se dias < 30
- Filtro por data range automático

### 4. Testes Vitest
**Ficheiro:** `server/inspecoes.test.ts`

Preparados 8 testes:
1. Criar inspeção com todos os campos
2. Ler inspeção por ID
3. Atualizar inspeção
4. Listar todas as inspeções
5. Eliminar inspeção
6. Validar enum tipoInspecao
7. Validar enum estado
8. Calcular diasAteProximaInspecao

**Status:** Testes falham com erro `Field 'categoria' doesn't have a default value` porque a BD ainda tem a estrutura antiga.

### 5. Build Status
- ✅ TypeScript: 0 erros
- ✅ Dev Server: Rodando normalmente
- ✅ Sem regressões noutros módulos

---

## ⏳ O QUE FICA PENDENTE (Depende da Migration 0017)

### 1. Aplicar Migration 0017 na BD TiDB
**Ficheiro:** `drizzle/0017_inspecoes_expansion.sql`

SQL que precisa ser executado:
```sql
ALTER TABLE `inspecoes` 
DROP COLUMN `categoria`,
DROP COLUMN `entidadeResponsavel`,
DROP COLUMN `dataInspecao`,
DROP COLUMN `dataProxima`,
DROP COLUMN `validade`,
DROP COLUMN `estadoAnalise`,
ADD COLUMN `tipoInspecao` ENUM('gas', 'elevadores', 'scie_incendio', 'eletricidade', 'carregamento_ve', 'avac_ventilacao', 'outros') NOT NULL AFTER `condominioId`,
ADD COLUMN `entidadeEmpresa` VARCHAR(255) AFTER `tipoInspecao`,
ADD COLUMN `tecnico` VARCHAR(255) AFTER `entidadeEmpresa`,
ADD COLUMN `dataUltimaInspecao` DATE AFTER `tecnico`,
ADD COLUMN `dataProximaInspecao` DATE AFTER `dataUltimaInspecao`,
ADD COLUMN `diasAteProximaInspecao` INT AFTER `dataProximaInspecao`,
ADD COLUMN `referenciaRelatorio` VARCHAR(255) AFTER `observacoes`,
ADD COLUMN `numeroCertificado` VARCHAR(100) AFTER `referenciaRelatorio`,
ADD COLUMN `obrigatoria` BOOLEAN DEFAULT FALSE AFTER `numeroCertificado`;
```

**Como aplicar:**
1. Ir ao Management UI → Database
2. Executar a SQL acima
3. Confirmar que a estrutura da tabela foi alterada

### 2. Validar CRUD no Browser
Após a migration ser aplicada:
1. Navegar para Inspeções
2. Criar nova inspeção com todos os campos
3. Verificar que os dados foram gravados corretamente
4. Editar a inspeção
5. Verificar que a edição foi aplicada
6. Ver detalhe da inspeção
7. Eliminar inspeção
8. Confirmar que foi removida

### 3. Validar Persistência dos Novos Campos
Após criar/editar inspeção:
1. Verificar que `tipoInspecao` foi gravado
2. Verificar que `dataProximaInspecao` foi gravado
3. Verificar que `diasAteProximaInspecao` foi calculado corretamente
4. Verificar que `estado` foi gravado
5. Verificar que `obrigatoria` foi gravado

### 4. Validar Integração com Calendário
Após criar inspeção com `dataProximaInspecao`:
1. Navegar para Calendário
2. Confirmar que evento de inspeção aparece na data correta
3. Confirmar que título mostra tipo e empresa
4. Confirmar que descrição mostra técnico e dias até inspeção
5. Confirmar que urgência é marcada se dias < 30

### 5. Executar Testes Vitest
Após migration ser aplicada:
```bash
pnpm test server/inspecoes.test.ts
```
Todos os 8 testes devem passar.

---

## 📋 Checklist de Validação Final

Após aplicar a migration 0017:

- [ ] Migration 0017 aplicada sem erros
- [ ] Estrutura da tabela inspecoes confirmada com 11 novos campos
- [ ] Build limpo (0 erros TypeScript)
- [ ] Criar inspeção funciona e persiste dados
- [ ] Editar inspeção funciona e atualiza dados
- [ ] Ver detalhe funciona
- [ ] Eliminar inspeção funciona
- [ ] Novos campos persistem corretamente na BD
- [ ] Calendário mostra eventos de inspeção
- [ ] Urgência no calendário funciona (< 30 dias)
- [ ] Vitest inspecoes.test.ts passa 8/8 testes
- [ ] Sem regressões noutros módulos (Condomínios, Ocorrências, Assembleias)

---

## 🔍 Detalhes Técnicos

### Schema dos Campos Novos
| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| tipoInspecao | ENUM | Sim | Tipo de inspeção (7 valores) |
| entidadeEmpresa | VARCHAR(255) | Não | Empresa responsável |
| tecnico | VARCHAR(255) | Não | Nome do técnico |
| dataUltimaInspecao | DATE | Não | Data da última inspeção |
| dataProximaInspecao | DATE | Não | Data da próxima inspeção |
| diasAteProximaInspecao | INT | Não | Dias até próxima (calculado automaticamente) |
| referenciaRelatorio | VARCHAR(255) | Não | Referência do relatório |
| numeroCertificado | VARCHAR(100) | Não | Número do certificado |
| obrigatoria | BOOLEAN | Não | Flag de obrigatoriedade (default: false) |

### Campos Removidos (Deprecados)
- categoria
- entidadeResponsavel
- dataInspecao
- dataProxima
- validade
- estadoAnalise

### Campos Mantidos
- id
- condominioId
- userId
- estado (renomeado para usar novo enum)
- resultado
- observacoes
- deletedAt
- createdAt
- updatedAt

---

## 📝 Notas Importantes

1. **Sem Dependências de Outros Módulos**: Nenhuma mudança foi feita em Condomínios, Ocorrências, Assembleias ou outros módulos.

2. **Cálculo Automático**: O campo `diasAteProximaInspecao` é calculado automaticamente no backend quando `dataProximaInspecao` é definida ou atualizada.

3. **Integração Calendário**: O calendário já está preparado para mostrar eventos de inspeção. Após a migration, os eventos aparecerão automaticamente.

4. **Validação Zod**: Todos os inputs são validados com Zod, garantindo tipo-segurança end-to-end.

5. **Testes Preparados**: Os testes vitest estão prontos e falhando apenas porque a BD ainda tem a estrutura antiga. Passarão após a migration.

---

## 🚀 Próximos Passos

1. **Aplicar migration 0017** na BD TiDB (via Management UI)
2. **Executar testes vitest** para validar CRUD
3. **Testar no browser** criar, editar, eliminar inspeções
4. **Validar calendário** mostra eventos de inspeção
5. **Salvar checkpoint** com todas as funcionalidades validadas
