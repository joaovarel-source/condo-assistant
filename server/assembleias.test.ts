import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import { assembleias } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Assembleias Create", () => {
  let db: any;
  let testAssembleiaId: number | null = null;

  beforeAll(async () => {
    db = await getDb();
    if (!db) {
      throw new Error("Database connection failed");
    }
  });

  afterAll(async () => {
    // Limpar dados de teste
    if (testAssembleiaId && db) {
      try {
        await db.delete(assembleias).where(eq(assembleias.id, testAssembleiaId));
      } catch (e) {
        console.log("Cleanup error (expected if test failed):", e);
      }
    }
  });

  it("deve criar uma assembleia com todos os campos operacionais", async () => {
    if (!db) throw new Error("Database not available");

    const hoje = new Date();
    const dataAssembleia = new Date(hoje.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 dias no futuro
    const dataEntregaAta = new Date(hoje.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 dias no futuro

    const diasAteAssembleia = Math.ceil(
      (dataAssembleia.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24)
    );
    const diasAteEntregaAta = Math.ceil(
      (dataEntregaAta.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Criar assembleia com todos os campos
    const result = await db.insert(assembleias).values({
      condominioId: 1, // Usar um condomínio existente
      tipoReuniao: "Ordinária",
      dataAssembleia,
      hora: "14:30",
      local: "Salão de festas",
      ordemTrabalhos: "1. Aprovação de contas\n2. Eleição de corpos gerentes",
      observacoes: "Assembleia de teste",
      estado: "agendada",
      diasAteAssembleia,
      dataEntregaAta,
      diasAteEntregaAta,
      envioConvocatoria: "Email",
      envioCartas: "Carta",
      linksAcesso: "https://meet.google.com/test",
      atasEnviadasEmail: false,
      atasEnviadasCarta: false,
      notas: "Notas de teste",
      presidiu: "João Silva",
    });

    expect(result).toBeDefined();
    expect(result[0]).toBeDefined();
    expect(result[0].insertId).toBeGreaterThan(0);

    testAssembleiaId = result[0].insertId;

    // Verificar que a assembleia foi criada
    const created = await db
      .select()
      .from(assembleias)
      .where(eq(assembleias.id, testAssembleiaId))
      .limit(1);

    expect(created).toHaveLength(1);
    expect(created[0].tipoReuniao).toBe("Ordinária");
    expect(created[0].hora).toBe("14:30");
    expect(created[0].local).toBe("Salão de festas");
    expect(created[0].presidiu).toBe("João Silva");
    expect(created[0].envioConvocatoria).toBe("Email");
    expect(created[0].envioCartas).toBe("Carta");
    expect(created[0].linksAcesso).toBe("https://meet.google.com/test");
    expect(created[0].atasEnviadasEmail).toBe(false);
    expect(created[0].atasEnviadasCarta).toBe(false);
    expect(created[0].notas).toBe("Notas de teste");
    expect(created[0].diasAteAssembleia).toBe(diasAteAssembleia);
    expect(created[0].diasAteEntregaAta).toBe(diasAteEntregaAta);
  });

  it("deve criar uma assembleia com campos opcionais vazios", async () => {
    if (!db) throw new Error("Database not available");

    const dataAssembleia = new Date();
    dataAssembleia.setDate(dataAssembleia.getDate() + 3);

    const result = await db.insert(assembleias).values({
      condominioId: 1,
      dataAssembleia,
      estado: "agendada",
    });

    expect(result).toBeDefined();
    expect(result[0].insertId).toBeGreaterThan(0);

    const id = result[0].insertId;
    testAssembleiaId = id;

    // Verificar que foi criada com valores padrão
    const created = await db
      .select()
      .from(assembleias)
      .where(eq(assembleias.id, id))
      .limit(1);

    expect(created).toHaveLength(1);
    expect(created[0].tipoReuniao).toBeNull();
    expect(created[0].hora).toBeNull();
    expect(created[0].atasEnviadasEmail).toBe(false);
    expect(created[0].atasEnviadasCarta).toBe(false);
  });
});
