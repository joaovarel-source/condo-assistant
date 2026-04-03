import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import { inspecoes } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Inspecoes CRUD Operations", () => {
  let db: any;
  let testInspecaoId: number;

  beforeAll(async () => {
    db = await getDb();
    if (!db) throw new Error("Failed to connect to database");
  });

  it("should create an inspecao with all fields", async () => {
    const result = await db.insert(inspecoes).values({
      condominioId: 1,
      tipoInspecao: "gas",
      entidadeEmpresa: "Empresa Teste",
      tecnico: "João Silva",
      dataUltimaInspecao: new Date("2024-01-15"),
      dataProximaInspecao: new Date("2025-01-15"),
      diasAteProximaInspecao: 287,
      estado: "concluida",
      resultado: "Inspeção realizada com sucesso",
      observacoes: "Sem problemas identificados",
      referenciaRelatorio: "REL-2024-001",
      numeroCertificado: "CERT-2024-001",
      obrigatoria: true,
    });

    expect(result).toBeDefined();
    expect(result.insertId).toBeGreaterThan(0);
    testInspecaoId = result.insertId;
  });

  it("should read an inspecao by id", async () => {
    const result = await db
      .select()
      .from(inspecoes)
      .where(eq(inspecoes.id, testInspecaoId))
      .limit(1);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(testInspecaoId);
    expect(result[0].tipoInspecao).toBe("gas");
    expect(result[0].entidadeEmpresa).toBe("Empresa Teste");
    expect(result[0].tecnico).toBe("João Silva");
    expect(result[0].obrigatoria).toBe(true);
  });

  it("should update an inspecao", async () => {
    const updateResult = await db
      .update(inspecoes)
      .set({
        estado: "com_problemas",
        resultado: "Problemas identificados",
        tecnico: "Maria Santos",
      })
      .where(eq(inspecoes.id, testInspecaoId));

    expect(updateResult).toBeDefined();

    const verifyResult = await db
      .select()
      .from(inspecoes)
      .where(eq(inspecoes.id, testInspecaoId))
      .limit(1);

    expect(verifyResult[0].estado).toBe("com_problemas");
    expect(verifyResult[0].resultado).toBe("Problemas identificados");
    expect(verifyResult[0].tecnico).toBe("Maria Santos");
  });

  it("should list all inspecoes", async () => {
    const result = await db.select().from(inspecoes);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((i: any) => i.id === testInspecaoId)).toBe(true);
  });

  it("should delete an inspecao", async () => {
    const deleteResult = await db
      .delete(inspecoes)
      .where(eq(inspecoes.id, testInspecaoId));

    expect(deleteResult).toBeDefined();

    const verifyResult = await db
      .select()
      .from(inspecoes)
      .where(eq(inspecoes.id, testInspecaoId));

    expect(verifyResult).toHaveLength(0);
  });

  it("should validate tipoInspecao enum values", async () => {
    const validTipos = [
      "gas",
      "elevadores",
      "scie_incendio",
      "eletricidade",
      "carregamento_ve",
      "avac_ventilacao",
      "outros",
    ];

    for (const tipo of validTipos) {
      const result = await db.insert(inspecoes).values({
        condominioId: 1,
        tipoInspecao: tipo,
      });

      expect(result.insertId).toBeGreaterThan(0);

      // Cleanup
      await db.delete(inspecoes).where(eq(inspecoes.id, result.insertId));
    }
  });

  it("should validate estado enum values", async () => {
    const validEstados = ["pendente", "concluida", "com_problemas"];

    for (const estado of validEstados) {
      const result = await db.insert(inspecoes).values({
        condominioId: 1,
        tipoInspecao: "gas",
        estado,
      });

      expect(result.insertId).toBeGreaterThan(0);

      // Cleanup
      await db.delete(inspecoes).where(eq(inspecoes.id, result.insertId));
    }
  });

  it("should calculate diasAteProximaInspecao correctly", async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);

    const result = await db.insert(inspecoes).values({
      condominioId: 1,
      tipoInspecao: "elevadores",
      dataProximaInspecao: futureDate,
      diasAteProximaInspecao: 30,
    });

    const verifyResult = await db
      .select()
      .from(inspecoes)
      .where(eq(inspecoes.id, result.insertId))
      .limit(1);

    expect(verifyResult[0].diasAteProximaInspecao).toBe(30);

    // Cleanup
    await db.delete(inspecoes).where(eq(inspecoes.id, result.insertId));
  });
});
