# AUDITORIA FASE 1 - Unificação Arquitetural

## Tabelas com condominioId (19 tabelas)

1. **assembleias** - condominioId (notNull)
2. **atas** - condominioId (notNull)
3. **chaves** - condominioId (notNull)
4. **comunicacoes** - condominioId (nullable)
5. **contratosAvenças** - condominioId (notNull)
6. **extintores** - condominioId (notNull)
7. **faturacao** - condominioId (notNull)
8. **fornecedores** - condominioId (notNull)
9. **fracoes** - condominioId (notNull)
10. **inspecoes** - condominioId (notNull)
11. **judicial** - condominioId (notNull)
12. **obras** - condominioId (notNull)
13. **ocorrencias** - condominioId (notNull)
14. **propostasDecisao** - condominioId (notNull)
15. **quotaExtra** - condominioId (notNull)
16. **sinistros** - condominioId (notNull)
17. **sinistrosReembolsos** - condominioId (notNull)
18. **tarefas** - condominioId (notNull)
19. **visitas** - condominioId (notNull)

## Tabelas de Referência

- **condominios** - tabela local (ID canónico antigo)
- **improxyCondominios** - tabela do Improxy (ID novo - fonte de verdade)

## Próximos Passos

1. ✅ Identificar FKs que apontam para condominios(id)
2. ✅ Verificar dados em condominios vs improxyCondominios
3. ✅ Gerar script SQL de migração por tabela
4. ✅ Criar colunas temporárias condominioId_new
5. ✅ Mapear dados via código (campo codigo)
6. ✅ Validar contagens
7. ✅ Remover FKs antigas
8. ✅ Renomear colunas
