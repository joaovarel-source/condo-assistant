import { getDb } from './server/db-sync.ts';

const db = await getDb();
if (!db) {
  console.error('❌ Erro ao conectar à BD');
  process.exit(1);
}

const sql = `CREATE TABLE IF NOT EXISTS \`obras\` (
  \`id\` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  \`condominioId\` int NOT NULL,
  \`descricao\` text,
  \`localIntervencao\` varchar(255),
  \`dataRegisto\` timestamp DEFAULT CURRENT_TIMESTAMP,
  \`estado\` enum('proposta','aprovada','em_execucao','concluida','cancelada') DEFAULT 'proposta',
  \`orcamento\` decimal(10,2),
  \`empresa\` varchar(255),
  \`adjudicado\` boolean DEFAULT false,
  \`dataAdjudicacao\` timestamp NULL,
  \`observacoes\` text,
  \`estadoAnalise\` enum('pendente_externa','analisado_externamente','executado') DEFAULT 'pendente_externa' NOT NULL,
  \`descricaoObra\` text,
  \`localOcorrencia\` varchar(255),
  \`dataPedidoOrcamentos\` timestamp NULL,
  \`empresas\` text,
  \`valorOrcamento\` decimal(10,2),
  \`numeroOrcamento\` varchar(100),
  \`dataOrcamentos\` timestamp NULL,
  \`enviadoCondominosData\` timestamp NULL,
  \`assembleiaSN\` boolean DEFAULT false,
  \`dataComunicacao\` timestamp NULL,
  \`temEngenheiroCivil\` boolean DEFAULT false,
  \`dataAprovacaoOrcamento\` timestamp NULL,
  \`dataInicioObra\` timestamp NULL,
  \`horario\` varchar(100),
  \`tipoComunicacao\` varchar(100),
  \`dataTermino\` timestamp NULL,
  \`dataPagamento\` timestamp NULL,
  \`deletedAt\` timestamp NULL,
  \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_obras_condominioId\` FOREIGN KEY (\`condominioId\`) REFERENCES \`condominios\` (\`id\`) ON DELETE CASCADE
)`;

try {
  await db.execute(sql);
  console.log('✅ Tabela obras criada com sucesso');
} catch (error) {
  console.error('❌ Erro:', error.message);
  process.exit(1);
}
