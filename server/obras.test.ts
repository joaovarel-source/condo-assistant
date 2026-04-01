import { describe, it, expect } from "vitest";
import { getDb } from "./db";
import { obras } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Obras CRUD", () => {
  let obraId: number;

  it("Criar obra com todos os campos operacionais", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    const result = await db.insert(obras).values({
      condominioId: 1,
      localOcorrencia: "Telhado",
      descricaoObra: "Reparação de telhas danificadas",
      dataPedidoOrcamentos: new Date("2024-04-01"),
      empresas: "Empresa A, Empresa B",
      valorOrcamento: "5000.00",
      numeroOrcamento: "ORC-2024-001",
      estado: "proposta",
      dataOrcamentos: new Date("2024-04-05"),
      enviadoCondominosData: new Date("2024-04-10"),
      assembleiaSN: true,
      dataComunicacao: new Date("2024-04-12"),
      temEngenheiroCivil: true,
      dataAprovacaoOrcamento: new Date("2024-04-15"),
      dataInicioObra: new Date("2024-05-01"),
      horario: "09:00-17:00",
      tipoComunicacao: "Email",
      dataTermino: new Date("2024-05-10"),
      dataPagamento: new Date("2024-05-15"),
      observacoes: "Obra urgente",
      obs: "Observações adicionais",
    });

    expect(result).toBeDefined();
    obraId = result[0].insertId;
    expect(obraId).toBeGreaterThan(0);
  });

  it("Criar obra com campos opcionais vazios", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    const result = await db.insert(obras).values({
      condominioId: 1,
      descricaoObra: "Obra simples",
      estado: "proposta",
    });

    expect(result).toBeDefined();
    expect(result[0].insertId).toBeGreaterThan(0);
  });

  it("Obter obra por ID", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    const result = await db.select().from(obras).where(eq(obras.id, obraId)).limit(1);

    expect(result).toBeDefined();
    expect(result.length).toBe(1);
    expect(result[0].descricaoObra).toBe("Reparação de telhas danificadas");
  });

  it("Atualizar obra", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    await db.update(obras)
      .set({
        estado: "aprovada",
        observacoes: "Obra aprovada pela assembleia",
      })
      .where(eq(obras.id, obraId));

    const result = await db.select().from(obras).where(eq(obras.id, obraId)).limit(1);

    expect(result[0].estado).toBe("aprovada");
    expect(result[0].observacoes).toBe("Obra aprovada pela assembleia");
  });

  it("Deletar obra (soft delete)", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    await db.update(obras)
      .set({ deletedAt: new Date() })
      .where(eq(obras.id, obraId));

    const result = await db.select().from(obras).where(eq(obras.id, obraId)).limit(1);

    expect(result[0].deletedAt).toBeDefined();
  });
});
