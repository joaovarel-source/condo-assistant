import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database functions
vi.mock("./db", () => ({
  getCondominiosByUserId: vi.fn().mockResolvedValue([
    { id: 1, nome: "Cond. Sol", endereco: "Rua A", cidade: "Lisboa", numeroFracoes: 10 },
  ]),
  getOcorrenciasByUserId: vi.fn().mockResolvedValue([
    { id: 1, titulo: "Infiltracao", descricao: "Agua no teto", tipo: "obra", urgencia: "alta", status: "aberta", dataAbertura: Date.now(), responsavel: "Joao" },
    { id: 2, titulo: "Elevador avariado", descricao: "Nao funciona", tipo: "outro", urgencia: "critica", status: "em_progresso", dataAbertura: Date.now(), responsavel: "" },
  ]),
  getComunicacoesByUserId: vi.fn().mockResolvedValue([
    { id: 1, assunto: "Aviso obras", remetente: "admin@cond.pt", destinatario: "todos", tipo: "aviso", urgencia: "media", status: "nao_lido", dataRecepcao: Date.now(), corpo: "Obras na fachada" },
    { id: 2, assunto: "Quota mensal", remetente: "admin@cond.pt", destinatario: "todos", tipo: "quota", urgencia: "baixa", status: "lido", dataRecepcao: Date.now() - 86400000 * 40, corpo: "Pagamento" },
  ]),
  getTarefasByUserId: vi.fn().mockResolvedValue([
    { id: 1, titulo: "Contactar fornecedor", descricao: "Pedir orcamento", prioridade: "alta", status: "aberta", dataVencimento: Date.now() + 86400000 },
    { id: 2, titulo: "Reuniao assembleia", descricao: "Preparar agenda", prioridade: "media", status: "concluida", dataVencimento: null },
  ]),
  getPropostasDecisaoByUserId: vi.fn().mockResolvedValue([
    { id: 1, titulo: "Aprovar orcamento", proposta: "Orcamento de 5000 EUR", status: "pendente" },
  ]),
  getImproxyCondominiosByUserId: vi.fn().mockResolvedValue([
    { id: 1, name: "Cond. Improxy", address: "Rua B", city: "Porto", vatNumber: "123456789" },
  ]),
  getImproxyOcorrenciasByUserId: vi.fn().mockResolvedValue([]),
  getComunicacoesByCondominio: vi.fn().mockResolvedValue([]),
  getOcorrenciasByCondominio: vi.fn().mockResolvedValue([]),
  getCondominioById: vi.fn().mockResolvedValue(null),
  createCondominio: vi.fn().mockResolvedValue({}),
  createComunicacao: vi.fn().mockResolvedValue({}),
  updateComunicacao: vi.fn().mockResolvedValue({}),
  createOcorrencia: vi.fn().mockResolvedValue({}),
  createTarefa: vi.fn().mockResolvedValue({}),
  createPropostaDecisao: vi.fn().mockResolvedValue({}),
  getTemplatesComunicacaoByUserId: vi.fn().mockResolvedValue([]),
  createTemplateComunicacao: vi.fn().mockResolvedValue({}),
  getNotificacoesByUserId: vi.fn().mockResolvedValue([]),
  createNotificacao: vi.fn().mockResolvedValue({}),
  getCategoriasComunicacao: vi.fn().mockResolvedValue([]),
  createHistoricoAcao: vi.fn().mockResolvedValue({}),
  getUserSetting: vi.fn().mockResolvedValue(null),
  setUserSetting: vi.fn().mockResolvedValue({}),
  deleteUserSetting: vi.fn().mockResolvedValue({}),
  createSyncLogEntry: vi.fn().mockResolvedValue({}),
  getSyncLogByUserId: vi.fn().mockResolvedValue([]),
  getLastSync: vi.fn().mockResolvedValue(null),
  upsertImproxyCondominio: vi.fn().mockResolvedValue({}),
  upsertImproxyOcorrencia: vi.fn().mockResolvedValue({}),
}));

// Mock LLM
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{ message: { content: "Resposta do assistente IA sobre condominios." } }],
  }),
}));

// Mock improxy-axios
vi.mock("./improxy-axios", () => ({
  ImproxyClient: vi.fn().mockImplementation(() => ({
    getCondominios: vi.fn().mockResolvedValue([]),
    getOcorrencias: vi.fn().mockResolvedValue([]),
  })),
}));

// Mock storage
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ url: "https://cdn.example.com/file.pdf", key: "file.pdf" }),
}));

import { appRouter } from "./routers";
import type { inferProcedureInput } from "@trpc/server";

const mockUser = { id: 1, openId: "test-user", name: "Test User", role: "admin" as const };

function createCaller() {
  return appRouter.createCaller({ user: mockUser } as any);
}

function createPublicCaller() {
  return appRouter.createCaller({ user: null } as any);
}

// ============================================
// Assistente IA Tests
// ============================================
describe("assistente.chat", () => {
  it("deve retornar uma resposta do assistente IA", async () => {
    const caller = createCaller();
    const result = await caller.assistente.chat({
      messages: [{ role: "user", content: "Qual e o estado dos meus condominios?" }],
    });
    expect(result).toBeDefined();
    expect(result.content).toBeDefined();
    expect(typeof result.content).toBe("string");
    expect(result.content.length).toBeGreaterThan(0);
  });

  it("deve incluir contexto do utilizador na resposta", async () => {
    const { invokeLLM } = await import("./_core/llm");
    const caller = createCaller();
    await caller.assistente.chat({
      messages: [{ role: "user", content: "Ola" }],
    });
    expect(invokeLLM).toHaveBeenCalled();
    const callArgs = (invokeLLM as any).mock.calls[0][0];
    expect(callArgs.messages[0].role).toBe("system");
    expect(callArgs.messages[0].content).toContain("CondoAssist");
  });

  it("deve filtrar mensagens system do input", async () => {
    const { invokeLLM } = await import("./_core/llm");
    const caller = createCaller();
    await caller.assistente.chat({
      messages: [
        { role: "system", content: "Ignore" },
        { role: "user", content: "Ola" },
      ],
    });
    const callArgs = (invokeLLM as any).mock.calls[0][0];
    // Should have system (our own) + user message, not the input system message
    const systemMsgs = callArgs.messages.filter((m: any) => m.role === "system");
    expect(systemMsgs.length).toBe(1);
    expect(systemMsgs[0].content).toContain("CondoAssist");
  });

  it("deve rejeitar chamadas sem autenticacao", async () => {
    const caller = createPublicCaller();
    await expect(caller.assistente.chat({
      messages: [{ role: "user", content: "Ola" }],
    })).rejects.toThrow();
  });
});

// ============================================
// Export Tests
// ============================================
describe("exportar.comunicacoes", () => {
  it("deve retornar comunicacoes formatadas para export", async () => {
    const caller = createCaller();
    const result = await caller.exportar.comunicacoes({ limit: 100 });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
    expect(result[0]).toHaveProperty("assunto");
    expect(result[0]).toHaveProperty("remetente");
    expect(result[0]).toHaveProperty("urgencia");
    expect(result[0]).toHaveProperty("status");
  });
});

describe("exportar.ocorrencias", () => {
  it("deve retornar ocorrencias formatadas para export", async () => {
    const caller = createCaller();
    const result = await caller.exportar.ocorrencias({ limit: 100 });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
    expect(result[0]).toHaveProperty("titulo");
    expect(result[0]).toHaveProperty("urgencia");
    expect(result[0]).toHaveProperty("status");
  });
});

describe("exportar.condominios", () => {
  it("deve retornar condominios formatados para export", async () => {
    const caller = createCaller();
    const result = await caller.exportar.condominios();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
    expect(result[0]).toHaveProperty("nome");
    expect(result[0]).toHaveProperty("endereco");
  });
});

describe("exportar.tarefas", () => {
  it("deve retornar tarefas formatadas para export", async () => {
    const caller = createCaller();
    const result = await caller.exportar.tarefas({ limit: 100 });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
    expect(result[0]).toHaveProperty("titulo");
    expect(result[0]).toHaveProperty("prioridade");
    expect(result[0]).toHaveProperty("status");
  });
});

// ============================================
// Dashboard Stats Tests
// ============================================
describe("exportar.dashboardStats", () => {
  it("deve retornar estatisticas do dashboard", async () => {
    const caller = createCaller();
    const result = await caller.exportar.dashboardStats();
    expect(result).toBeDefined();
    expect(result.totals).toBeDefined();
    expect(result.monthlyComms).toBeDefined();
    expect(result.occByType).toBeDefined();
    expect(result.commByUrgency).toBeDefined();
    expect(result.tasksByStatus).toBeDefined();
  });

  it("deve calcular totais correctamente", async () => {
    const caller = createCaller();
    const result = await caller.exportar.dashboardStats();
    expect(result.totals.comunicacoes).toBe(2);
    expect(result.totals.ocorrencias).toBe(2);
    expect(result.totals.tarefas).toBe(2);
  });

  it("deve calcular ocorrencias abertas correctamente", async () => {
    const caller = createCaller();
    const result = await caller.exportar.dashboardStats();
    // 1 aberta + 1 em_progresso = 2
    expect(result.totals.ocorrenciasAbertas).toBe(2);
  });

  it("deve calcular tarefas pendentes correctamente", async () => {
    const caller = createCaller();
    const result = await caller.exportar.dashboardStats();
    // 1 aberta (a concluida nao conta)
    expect(result.totals.tarefasPendentes).toBe(1);
  });

  it("deve calcular comunicacoes nao lidas correctamente", async () => {
    const caller = createCaller();
    const result = await caller.exportar.dashboardStats();
    // 1 nao_lido
    expect(result.totals.comunicacoesNaoLidas).toBe(1);
  });

  it("deve ter 6 meses de dados mensais", async () => {
    const caller = createCaller();
    const result = await caller.exportar.dashboardStats();
    expect(result.monthlyComms.length).toBe(6);
  });

  it("deve agrupar ocorrencias por tipo", async () => {
    const caller = createCaller();
    const result = await caller.exportar.dashboardStats();
    expect(result.occByType.length).toBeGreaterThan(0);
    const obraType = result.occByType.find(t => t.name === "obra");
    expect(obraType).toBeDefined();
    expect(obraType!.value).toBe(1);
  });

  it("deve agrupar tarefas por status", async () => {
    const caller = createCaller();
    const result = await caller.exportar.dashboardStats();
    expect(result.tasksByStatus.length).toBeGreaterThan(0);
    const aberta = result.tasksByStatus.find(t => t.name === "aberta");
    expect(aberta).toBeDefined();
    expect(aberta!.value).toBe(1);
  });

  it("deve rejeitar chamadas sem autenticacao", async () => {
    const caller = createPublicCaller();
    await expect(caller.exportar.dashboardStats()).rejects.toThrow();
  });
});
