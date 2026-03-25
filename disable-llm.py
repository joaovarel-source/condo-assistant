#!/usr/bin/env python3
"""
Script para desativar LLM em routers.ts - Fase 1
Substitui cada chamada invokeLLM por retorno fixo "Análise externa obrigatória"
"""

import re
import sys

def disable_llm_phase1(content):
    """Desativa LLM mantendo estrutura TypeScript intacta"""
    
    # 1. analisarTexto (linhas 61-160)
    pattern1 = r'(analisarTexto: protectedProcedure\s+\.input\(z\.object\(\{[^}]+\}\)\)\s+\.mutation\(async \(\{ ctx, input \}\) => \{)\s+try \{[\s\S]*?return \{ success: false, error: error\.message \};\s+\}\s+\}\),'
    replacement1 = r'''\1
        // FASE 1: Desativar LLM - análise externa obrigatória
        return {
          success: true,
          analise: {
            assunto: "[Análise externa obrigatória]",
            remetente: "[Não identificado automaticamente]",
            destinatario: "[Não identificado automaticamente]",
            tipo: "email_recebido",
            urgencia: "media",
            categoria: "outro",
            resumo: "Análise externa obrigatória. O utilizador deve revisar e preencher manualmente.",
            acoes_sugeridas: [],
            palavras_chave: [],
          },
        };
      }),'''
    
    # Aplicar substituição 1
    content = re.sub(pattern1, replacement1, content, count=1)
    
    return content

# Ler ficheiro
try:
    with open('/home/ubuntu/condo-assistant/server/routers.ts', 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Aplicar desativação
    content = disable_llm_phase1(content)
    
    # Escrever de volta
    with open('/home/ubuntu/condo-assistant/server/routers.ts', 'w', encoding='utf-8') as f:
        f.write(content)
    
    print("✓ LLM desativado com sucesso em analisarTexto")
    
except Exception as e:
    print(f"✗ Erro: {e}", file=sys.stderr)
    sys.exit(1)
