/**
 * Hook reutilizável para obter condomínios com código e formatação uniforme.
 * Formato: [código] - [nome]
 * Ordenação: código numérico crescente (sem código vai para o fim)
 */
import { trpc } from "@/lib/trpc";

export interface CondominioOption {
  id: number;
  nome: string;
  codigo: string | null;
  label: string; // formato: "0017 - Rua Liga dos Melhoramentos, Nº 21"
}

export function useCondominios() {
  const { data, isLoading, error } = trpc.condominios.listarComCodigo.useQuery();

  const condominios: CondominioOption[] = (data ?? []).map((c) => ({
    id: c.id,
    nome: c.nome,
    codigo: c.codigo ?? null,
    label: c.codigo
      ? `${c.codigo} - ${c.nome}`
      : `[sem código] - ${c.nome}`,
  }));

  return { condominios, isLoading, error };
}

/**
 * Formata um condomínio para exibição: [código] - [nome]
 */
export function formatCondominio(
  id: number,
  condominios: CondominioOption[]
): string {
  const c = condominios.find((c) => c.id === id);
  if (!c) return `Condomínio ID: ${id}`;
  return c.label;
}
