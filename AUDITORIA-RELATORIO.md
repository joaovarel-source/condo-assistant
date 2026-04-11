# AUDITORIA ARQUITETURAL - CONDOMÍNIOS

## Status: PENDENTE EXECUÇÃO SQL

Este relatório será preenchido após execução do SQL de auditoria.

### Ficheiro SQL de Auditoria
- Localização: `/home/ubuntu/condo-assistant/AUDITORIA-FASE1-SQL.sql`
- Contém 13 queries de validação
- Sem ALTER TABLE destrutivo
- Apenas SELECT para mapeamento

### Queries incluídas:
1. ✅ Listar todas as tabelas com `condominioId`
2. ✅ Listar todas as FKs para `condominios`
3. ✅ Contar registos em `condominios`
4. ✅ Contar registos em `improxyCondominios`
5. ✅ Contar registos por tabela de módulos
6. ✅ Listar todos os `condominioId` únicos usados
7. ✅ Comparar IDs usados vs IDs existentes
8. ✅ Identificar registos órfãos
9. ✅ Comparar `condominios` vs `improxyCondominios` por código
10. ✅ Identificar códigos duplicados em `condominios`
11. ✅ Identificar códigos duplicados em `improxyCondominios`
12. ✅ Listar `condominios` sem correspondência em `improxyCondominios`
13. ✅ Listar `improxyCondominios` sem correspondência em `condominios`

### Próximo Passo
Executar o SQL acima na BD e preencher este relatório com os resultados.

---

## RESULTADOS DA AUDITORIA

### 1. Tabelas com `condominioId`
(Pendente execução SQL)

### 2. Foreign Keys Atuais
(Pendente execução SQL)

### 3. Contagem de Registos
(Pendente execução SQL)

### 4. Registos Órfãos
(Pendente execução SQL)

### 5. Códigos Duplicados
(Pendente execução SQL)

### 6. Correspondência condominios ↔ improxyCondominios
(Pendente execução SQL)

### 7. Conclusões
(Pendente análise)

### 8. Recomendação Arquitetural
(Pendente análise)

---

## PRÓXIMOS PASSOS

1. Executar `AUDITORIA-FASE1-SQL.sql` na BD
2. Preencher este relatório com resultados
3. Analisar correspondência e inconsistências
4. Gerar estratégia segura sem perda de dados
5. Implementar apenas após aprovação
