import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

console.log('Aplicando migration 0023: Sinistros - Novos campos operacionais\n');

try {
  const queries = [
    'ALTER TABLE `sinistros` ADD COLUMN `localizacao` TEXT AFTER `condominioId`',
    'ALTER TABLE `sinistros` ADD COLUMN `numeroProcessoSeguradora` VARCHAR(100) AFTER `localizacao`',
    'ALTER TABLE `sinistros` ADD COLUMN `dataParticipacao` DATE AFTER `numeroProcessoSeguradora`',
    'ALTER TABLE `sinistros` ADD COLUMN `numeroProcessoPerito` VARCHAR(100) AFTER `dataParticipacao`',
    'ALTER TABLE `sinistros` ADD COLUMN `agendamentoPeritagem` DATE AFTER `numeroProcessoPerito`',
    'ALTER TABLE `sinistros` ADD COLUMN `elementos` TEXT AFTER `agendamentoPeritagem`',
    'ALTER TABLE `sinistros` ADD COLUMN `diaPedido` DATE AFTER `elementos`',
    'ALTER TABLE `sinistros` ADD COLUMN `diaEnvio` DATE AFTER `diaPedido`',
    'ALTER TABLE `sinistros` ADD COLUMN `elementosEnviados` TEXT AFTER `diaEnvio`',
    'ALTER TABLE `sinistros` ADD COLUMN `email` VARCHAR(255) AFTER `elementosEnviados`',
    'ALTER TABLE `sinistros` ADD COLUMN `hora` VARCHAR(10) AFTER `email`',
  ];
  
  for (const query of queries) {
    try {
      console.log(`Executando: ${query.substring(0, 70)}...`);
      await conn.query(query);
    } catch (e) {
      if (e.message.includes('Duplicate column')) {
        console.log(`  ⚠ Coluna já existe, pulando...`);
      } else {
        throw e;
      }
    }
  }
  
  console.log('\n✓ Migration aplicada com sucesso!');
  
  // Verificar colunas
  const [cols] = await conn.query('DESCRIBE sinistros');
  const newCols = ['localizacao', 'numeroProcessoSeguradora', 'dataParticipacao', 'numeroProcessoPerito', 'agendamentoPeritagem', 'elementos', 'diaPedido', 'diaEnvio', 'elementosEnviados', 'email', 'hora'];
  const colNames = cols.map(c => c.Field);
  
  console.log('\nVerificação de colunas:');
  newCols.forEach(col => {
    const exists = colNames.includes(col);
    console.log(`  ${exists ? '✓' : '✗'} ${col}`);
  });
  
} catch (error) {
  console.error('Erro:', error.message);
}

await conn.end();
