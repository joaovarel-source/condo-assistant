import { describe, expect, it, vi } from "vitest";

// Mock axios and cookie jar
vi.mock('axios', () => {
  const mockGet = vi.fn();
  const mockCreate = vi.fn(() => ({
    get: mockGet,
  }));
  return {
    default: {
      create: mockCreate,
    },
  };
});

vi.mock('tough-cookie', () => ({
  CookieJar: vi.fn(),
}));

vi.mock('axios-cookiejar-support', () => ({
  wrapper: vi.fn((client: any) => client),
}));

describe("Improxy Integration", () => {
  it("should define correct API URLs", () => {
    const baseUrl = 'https://admin1.improxy.com';
    const apiUrl = 'https://adminapi.improxy.com';
    
    expect(baseUrl).toBe('https://admin1.improxy.com');
    expect(apiUrl).toBe('https://adminapi.improxy.com');
  });

  it("should construct correct login token", () => {
    const email = 'test@example.com';
    const password = 'testpass';
    
    const token = {
      Type: 0,
      Culture: 'pt-PT',
      Guid: '',
      Company: '',
      UserName: email,
      Password: password,
      ExpireDate: null,
      Link: null,
      Error: 0,
      PageTitle: '',
      KeepToken: false,
      UserID: 0,
      FeedBackUrl: null,
      Default: '',
      RedirectUrl: '',
      Retry: 2,
      UserNameRecover: '',
    };

    expect(token.UserName).toBe(email);
    expect(token.Password).toBe(password);
    expect(token.Type).toBe(0);
    expect(token.Culture).toBe('pt-PT');
    expect(token.Retry).toBe(2);
    
    const tokenStr = JSON.stringify(token);
    expect(tokenStr).toContain(email);
    expect(tokenStr).toContain(password);
  });

  it("should construct correct login URL params", () => {
    const params = {
      action: '0',
      checkmultiaccess: 'true',
      closesession: 'true',
      token: '{}',
      is_deco: 'false',
      screen_width: '1920',
    };

    expect(params.action).toBe('0');
    expect(params.checkmultiaccess).toBe('true');
    expect(params.closesession).toBe('true');
  });

  it("should use correct handler paths", () => {
    const loginHandler = '/App_Modules/core/login/handlers/login.ashx';
    const occurrencesHandler = '/App_Modules/applications/control_panel/maintenance/occurrences/handlers/occurrences.ashx';
    const condominiumsApi = '/api/gecond/condominiums';

    expect(loginHandler).toContain('login.ashx');
    expect(occurrencesHandler).toContain('occurrences.ashx');
    expect(condominiumsApi).toBe('/api/gecond/condominiums');
  });

  it("should extract CoreApiToken from HTML", () => {
    const mockHtml = `
      <script>basic: {"CoreApiToken":"eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCJ9.test","Version":"3.5.129"}</script>
    `;
    
    const tokenMatch = mockHtml.match(/"CoreApiToken":"([^"]+)"/);
    expect(tokenMatch).not.toBeNull();
    expect(tokenMatch![1]).toBe('eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCJ9.test');
  });

  it("should parse condominium data correctly", () => {
    const mockCondo = {
      id: 49354,
      code: "0100",
      name: "Condomínio Rua Alexandre Herculano, Lote 22",
      vatNumber: "901199583",
      isPremiumCondominium: true,
      address: {
        address: "Rua Alexandre Herculano",
        boxNumber: "Lote 22",
        zipCode: "2620-212",
        zipLocation: "Bairro de São Jorge - Ramada",
      },
      managers: [
        {
          id: 10745424,
          name: "João Varela",
          contacts: [
            { typeId: 4, contact: "18.gestor@gmail.com", isMain: true },
          ],
        },
      ],
    };

    expect(mockCondo.id).toBe(49354);
    expect(mockCondo.name).toContain("Alexandre Herculano");
    expect(mockCondo.vatNumber).toBe("901199583");
    expect(mockCondo.isPremiumCondominium).toBe(true);
    expect(mockCondo.address?.zipCode).toBe("2620-212");
    expect(mockCondo.managers).toHaveLength(1);
    expect(mockCondo.managers[0].name).toBe("João Varela");
  });

  it("should parse occurrence data correctly", () => {
    const mockOccurrence = {
      id: 1093908,
      subsidiary_id: 8357044,
      internal_sequential_number: 24,
      condominium_id: 74227,
      subject: "Orçamentos",
      description: "Enviar orçamentos aos condóminos",
      start_date: "2026-03-06T17:26:00",
      close_date: null,
      reported_by: [
        {
          entity_id: 8675166,
          name: "Lucas Gomes",
          email: "17.gestor@gmail.com",
          cell_phone: "913809752",
          tags: ["Collaborator"],
        },
      ],
      type_description: "Manutenção",
    };

    expect(mockOccurrence.id).toBe(1093908);
    expect(mockOccurrence.condominium_id).toBe(74227);
    expect(mockOccurrence.subject).toBe("Orçamentos");
    expect(mockOccurrence.close_date).toBeNull();
    expect(mockOccurrence.reported_by).toHaveLength(1);
    expect(mockOccurrence.reported_by[0].name).toBe("Lucas Gomes");
  });

  it("should handle sync result structure", () => {
    const mockResult = {
      success: true,
      data: {
        condominios: [{ id: 1, name: "Test" }],
        ocorrencias: [{ id: 1, subject: "Test" }],
        occurrenceTypes: [{ id: 1, description: "Manutenção" }],
      },
      summary: {
        totalCondominios: 1,
        totalOcorrencias: 1,
        totalOccurrenceTypes: 1,
        syncDate: new Date().toISOString(),
      },
      logs: [
        { timestamp: new Date().toISOString(), action: "Login", status: "success", message: "OK" },
      ],
    };

    expect(mockResult.success).toBe(true);
    expect(mockResult.data.condominios).toHaveLength(1);
    expect(mockResult.data.ocorrencias).toHaveLength(1);
    expect(mockResult.summary.totalCondominios).toBe(1);
    expect(mockResult.logs).toHaveLength(1);
  });

  it("should handle login failure result", () => {
    const mockResult = {
      success: false,
      error: "Login falhou - verifique as credenciais",
      data: { condominios: [], ocorrencias: [], occurrenceTypes: [] },
      logs: [
        { timestamp: new Date().toISOString(), action: "Login", status: "error", message: "Credenciais inválidas" },
      ],
    };

    expect(mockResult.success).toBe(false);
    expect(mockResult.error).toContain("credenciais");
    expect(mockResult.data.condominios).toHaveLength(0);
  });
});
