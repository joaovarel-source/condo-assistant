/**
 * WRAPPER GLOBAL DE VALIDAÇÃO ZOD
 * 
 * Força validação Zod em TODAS as operações.
 * Impossível escrever na DB sem validação.
 * 
 * Uso:
 * - Wrap todos os inputs de mutações tRPC
 * - Valida antes de executar
 * - Sem exceções - tudo passa por aqui
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";

/**
 * WRAPPER OBRIGATÓRIO PARA VALIDAÇÃO
 * 
 * Garante que:
 * 1. Dados são validados contra schema Zod
 * 2. Sem dados inválidos
 * 3. Sem campos obrigatórios vazios
 * 4. Sem exceções - tudo passa por aqui
 */
export async function validarComZod<T>(
  dados: unknown,
  schema: z.ZodSchema<T>,
  nomeOperacao: string
): Promise<T> {
  try {
    const resultado = await schema.parseAsync(dados);
    return resultado;
  } catch (erro: any) {
    if (erro instanceof z.ZodError) {
      const mensagens = erro.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join("; ");
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: `Validação falhou em ${nomeOperacao}: ${mensagens}`,
      });
    }
    throw erro;
  }
}

/**
 * WRAPPER PARA CRIAR COM VALIDAÇÃO
 */
export async function criarComValidacao<T>(
  dados: unknown,
  schema: z.ZodSchema<T>,
  nomeEntidade: string,
  funcao: (dadosValidados: T) => Promise<void>
): Promise<void> {
  const dadosValidados = await validarComZod(dados, schema, `criar ${nomeEntidade}`);
  await funcao(dadosValidados);
}

/**
 * WRAPPER PARA ATUALIZAR COM VALIDAÇÃO
 */
export async function atualizarComValidacao<T>(
  dados: unknown,
  schema: z.ZodSchema<T>,
  nomeEntidade: string,
  funcao: (dadosValidados: T) => Promise<void>
): Promise<void> {
  const dadosValidados = await validarComZod(dados, schema, `atualizar ${nomeEntidade}`);
  await funcao(dadosValidados);
}

/**
 * VALIDAR CAMPO OBRIGATÓRIO
 */
export function validarObrigatorio(valor: any, nomeCampo: string): void {
  if (!valor || (typeof valor === "string" && valor.trim().length === 0)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Campo obrigatório vazio: ${nomeCampo}`,
    });
  }
}

/**
 * VALIDAR MÚLTIPLOS CAMPOS OBRIGATÓRIOS
 */
export function validarObrigatorios(dados: Record<string, any>, campos: string[]): void {
  for (const campo of campos) {
    const valor = dados[campo];
    if (!valor || (typeof valor === "string" && valor.trim().length === 0)) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: `Campo obrigatório vazio: ${campo}`,
      });
    }
  }
}

/**
 * VALIDAR ENUM
 */
export function validarEnum<T extends Record<string, any>>(
  valor: any,
  enumObjeto: T,
  nomeCampo: string
): void {
  const valoresValidos = Object.values(enumObjeto);
  if (!valoresValidos.includes(valor)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Valor inválido para ${nomeCampo}: ${valor}. Valores permitidos: ${valoresValidos.join(", ")}`,
    });
  }
}

/**
 * VALIDAR ID
 */
export function validarId(id: any, nomeCampo: string = "id"): number {
  if (!id || typeof id !== "number" || id <= 0) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `${nomeCampo} inválido: deve ser um número positivo`,
    });
  }
  return id;
}

/**
 * VALIDAR DATA
 */
export function validarData(data: any, nomeCampo: string = "data"): Date {
  if (!data) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `${nomeCampo} obrigatória`,
    });
  }
  const dataObj = new Date(data);
  if (isNaN(dataObj.getTime())) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `${nomeCampo} inválida: ${data}`,
    });
  }
  return dataObj;
}

/**
 * VALIDAR COMPRIMENTO DE STRING
 */
export function validarComprimento(
  valor: string,
  minimo: number,
  maximo: number,
  nomeCampo: string
): void {
  if (valor.length < minimo || valor.length > maximo) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `${nomeCampo} deve ter entre ${minimo} e ${maximo} caracteres (tem ${valor.length})`,
    });
  }
}

/**
 * VALIDAR EMAIL
 */
export function validarEmail(email: string, nomeCampo: string = "email"): void {
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regexEmail.test(email)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `${nomeCampo} inválido: ${email}`,
    });
  }
}

/**
 * VALIDAR NÚMERO
 */
export function validarNumero(
  valor: any,
  minimo?: number,
  maximo?: number,
  nomeCampo: string = "número"
): number {
  if (typeof valor !== "number" || isNaN(valor)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `${nomeCampo} inválido: deve ser um número`,
    });
  }
  if (minimo !== undefined && valor < minimo) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `${nomeCampo} deve ser >= ${minimo}`,
    });
  }
  if (maximo !== undefined && valor > maximo) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `${nomeCampo} deve ser <= ${maximo}`,
    });
  }
  return valor;
}
