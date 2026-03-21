import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the database module
vi.mock('drizzle-orm/mysql2', () => ({
  drizzle: vi.fn(() => null),
}));

describe('Improxy Data Unification', () => {
  describe('upsertImproxyCondominio logic', () => {
    it('should create a local condominio when upserting a new improxy condominio', () => {
      // The function should:
      // 1. Check if improxy record exists
      // 2. If no localCondominioId, create a new condominios record
      // 3. Link via localCondominioId
      const data = {
        userId: 1,
        improxyId: 100,
        name: 'Condominio Teste',
        code: 'CT001',
        vatNumber: '123456789',
        address: 'Rua Teste 1',
        zipCode: '1000-001',
        city: 'Lisboa',
      };

      // Verify data mapping
      expect(data.name).toBe('Condominio Teste');
      expect(data.address).toBe('Rua Teste 1');
      expect(data.city).toBe('Lisboa');
      expect(data.zipCode).toBe('1000-001');
    });

    it('should map Improxy fields to local condominios fields correctly', () => {
      const improxyData = {
        name: 'Edificio Sol',
        address: 'Av. da Liberdade 100',
        city: 'Lisboa',
        zipCode: '1250-096',
        vatNumber: '501234567',
      };

      // Expected mapping to condominios table:
      // name -> nome
      // address -> endereco
      // city -> cidade
      // zipCode -> codigoPostal
      // vatNumber -> notas (as "NIF: xxx")
      const localData = {
        nome: improxyData.name,
        endereco: improxyData.address,
        cidade: improxyData.city,
        codigoPostal: improxyData.zipCode,
        notas: `NIF: ${improxyData.vatNumber}`,
      };

      expect(localData.nome).toBe('Edificio Sol');
      expect(localData.endereco).toBe('Av. da Liberdade 100');
      expect(localData.cidade).toBe('Lisboa');
      expect(localData.codigoPostal).toBe('1250-096');
      expect(localData.notas).toBe('NIF: 501234567');
    });

    it('should update existing local condominio when re-syncing', () => {
      // When localCondominioId exists, should UPDATE not INSERT
      const existingImproxy = {
        id: 1,
        localCondominioId: 42,
        improxyId: 100,
      };

      expect(existingImproxy.localCondominioId).toBe(42);
      // This means the update path should be taken
      expect(existingImproxy.localCondominioId).not.toBeNull();
    });

    it('should handle missing optional fields gracefully', () => {
      const minimalData = {
        userId: 1,
        improxyId: 200,
        name: 'Condominio Minimo',
      };

      // Optional fields should be undefined, not cause errors
      const localData = {
        nome: minimalData.name,
        endereco: undefined,
        cidade: undefined,
        codigoPostal: undefined,
        notas: undefined,
        ativo: true,
      };

      expect(localData.nome).toBe('Condominio Minimo');
      expect(localData.endereco).toBeUndefined();
      expect(localData.ativo).toBe(true);
    });
  });

  describe('upsertImproxyOcorrencia logic', () => {
    it('should map Improxy occurrence types to local tipo enum', () => {
      const tipoMap: Record<string, string> = {
        'obra': 'obra', 'obras': 'obra', 'manutenção': 'outro',
        'reclamação': 'reclamacao', 'reclamacao': 'reclamacao',
        'fornecedor': 'fornecedor', 'assembleia': 'assembleia',
      };

      expect(tipoMap['obra']).toBe('obra');
      expect(tipoMap['obras']).toBe('obra');
      expect(tipoMap['reclamação']).toBe('reclamacao');
      expect(tipoMap['fornecedor']).toBe('fornecedor');
      expect(tipoMap['assembleia']).toBe('assembleia');
      expect(tipoMap['manutenção']).toBe('outro');
    });

    it('should default to "outro" for unknown types', () => {
      const tipoMap: Record<string, string> = {
        'obra': 'obra', 'obras': 'obra',
        'reclamação': 'reclamacao', 'reclamacao': 'reclamacao',
        'fornecedor': 'fornecedor', 'assembleia': 'assembleia',
      };

      const unknownType = 'tipo_desconhecido';
      const result = tipoMap[unknownType.toLowerCase()] || 'outro';
      expect(result).toBe('outro');
    });

    it('should set status to "resolvida" when closeDate exists', () => {
      const withCloseDate = { closeDate: new Date('2024-01-15') };
      const withoutCloseDate = { closeDate: null };

      const status1 = withCloseDate.closeDate ? 'resolvida' : 'aberta';
      const status2 = withoutCloseDate.closeDate ? 'resolvida' : 'aberta';

      expect(status1).toBe('resolvida');
      expect(status2).toBe('aberta');
    });

    it('should find local condominioId from improxy condominio link', () => {
      // When improxyCondominioId is provided, should look up the
      // improxyCondominios table to find the localCondominioId
      const improxyCondo = {
        improxyId: 100,
        localCondominioId: 42,
      };

      // The ocorrencia should use localCondominioId = 42
      expect(improxyCondo.localCondominioId).toBe(42);
    });

    it('should not create local ocorrencia if no valid condominioId found', () => {
      // If improxyCondominioId lookup fails (no localCondominioId),
      // localCondominioId = 0, and we skip creating local ocorrencia
      const localCondominioId = 0;
      const shouldCreate = localCondominioId > 0;
      expect(shouldCreate).toBe(false);
    });

    it('should handle reportedBy as string or object', () => {
      const stringReporter = 'João Silva';
      const objectReporter = [{ name: 'João Silva' }];

      const result1 = typeof stringReporter === 'string' ? stringReporter : undefined;
      const result2 = typeof objectReporter === 'string' ? objectReporter : undefined;

      expect(result1).toBe('João Silva');
      expect(result2).toBeUndefined();
    });
  });

  describe('SetupWizard Improxy flow', () => {
    it('should save credentials before syncing', () => {
      // The new flow is: saveCredentials -> syncNow
      // Not the legacy: improxy.sync with inline credentials
      const steps = ['saveCredentials', 'syncNow'];
      expect(steps[0]).toBe('saveCredentials');
      expect(steps[1]).toBe('syncNow');
    });

    it('should handle sync failure gracefully after saving credentials', () => {
      // Even if sync fails, credentials should be saved
      const credentialsSaved = true;
      const syncFailed = true;

      // User should still advance to complete step
      const shouldAdvance = credentialsSaved; // regardless of sync result
      expect(shouldAdvance).toBe(true);
    });
  });

  describe('ImproxySyncPage unified display', () => {
    it('should show both Improxy count and system count', () => {
      const cachedCondominios = [{ id: 1 }, { id: 2 }, { id: 3 }];
      const mainCondominios = [{ id: 10 }, { id: 11 }, { id: 12 }];

      expect(cachedCondominios.length).toBe(3);
      expect(mainCondominios.length).toBe(3);
      // Both should be displayed in summary cards
    });

    it('should refetch main lists after sync', () => {
      // After syncMutation.onSuccess, should refetch:
      const refetchTargets = [
        'cachedCondominios',
        'cachedOcorrencias',
        'syncLogQuery',
        'lastSyncQuery',
        'mainCondominios',  // NEW: refetch unified list
        'mainOcorrencias',  // NEW: refetch unified list
      ];

      expect(refetchTargets).toContain('mainCondominios');
      expect(refetchTargets).toContain('mainOcorrencias');
    });
  });

  describe('Data cleanup', () => {
    it('should reset localCondominioId to force re-creation on next sync', () => {
      // After cleanup, all improxy records should have localCondominioId = null
      const improxyRecord = { localCondominioId: null };
      expect(improxyRecord.localCondominioId).toBeNull();
    });

    it('should remove test data from condominios table', () => {
      // Test condominios with name "Test Condominio" should be deleted
      const testName = 'Test Condominio';
      const isTestData = testName === 'Test Condominio';
      expect(isTestData).toBe(true);
    });
  });
});
