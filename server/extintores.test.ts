import { describe, it, expect } from "vitest";
import { getDb } from "./db";
import { extintores } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Extintores CRUD", () => {
  let extintorId: number;

  it("Criar extintor com todos os campos", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    const validaAte = new Date();
    validaAte.setMonth(validaAte.getMonth() + 6);

    const diasAte = Math.ceil((validaAte.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    const result = await db.insert(extintores).values({
      condominioId: 1,
      validaAte,
      diasAteProximaInspecao: diasAte,
      tipo: "Extintor CO2",
      empresa: "Empresa Manutenção",
      contactos: "212 345 678",
      observacoes: "Instalado em corredor",
      tecnico: "João Silva",
    });

    expect(result).toBeDefined();
    extintorId = result[0].insertId;
    expect(extintorId).toBeGreaterThan(0);
  });

  it("Criar extintor com campos opcionais vazios", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    const validaAte = new Date();
    validaAte.setMonth(validaAte.getMonth() + 3);

    const diasAte = Math.ceil((validaAte.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    const result = await db.insert(extintores).values({
      condominioId: 1,
      validaAte,
      diasAteProximaInspecao: diasAte,
    });

    expect(result).toBeDefined();
    expect(result[0].insertId).toBeGreaterThan(0);
  });

  it("Obter extintor por ID", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    const result = await db.select().from(extintores).where(eq(extintores.id, extintorId)).limit(1);

    expect(result).toBeDefined();
    expect(result.length).toBe(1);
    expect(result[0].tipo).toBe("Extintor CO2");
  });

  it("Atualizar extintor", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    await db.update(extintores)
      .set({
        tecnico: "Maria Silva",
        observacoes: "Atualizado em abril",
      })
      .where(eq(extintores.id, extintorId));

    const result = await db.select().from(extintores).where(eq(extintores.id, extintorId)).limit(1);

    expect(result[0].tecnico).toBe("Maria Silva");
    expect(result[0].observacoes).toBe("Atualizado em abril");
  });

  it("Deletar extintor (soft delete)", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    await db.update(extintores)
      .set({ deletedAt: new Date() })
      .where(eq(extintores.id, extintorId));

    const result = await db.select().from(extintores).where(eq(extintores.id, extintorId)).limit(1);

    expect(result[0].deletedAt).toBeDefined();
  });

  it("Calcular diasAteProximaInspecao corretamente", async () => {
    const db = await getDb();
    if (!db) throw new Error("Erro ao conectar à base de dados");

    const validaAte = new Date();
    validaAte.setDate(validaAte.getDate() + 45);

    const diasAte = Math.ceil((validaAte.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    const result = await db.insert(extintores).values({
      condominioId: 1,
      validaAte,
      diasAteProximaInspecao: diasAte,
      tipo: "Teste Cálculo",
    });

    const inserted = await db.select().from(extintores).where(eq(extintores.id, result[0].insertId)).limit(1);

    expect(inserted[0].diasAteProximaInspecao).toBeGreaterThan(40);
    expect(inserted[0].diasAteProximaInspecao).toBeLessThanOrEqual(45);
  });
});
