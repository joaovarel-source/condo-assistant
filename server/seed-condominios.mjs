import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Função simples para parsear CSV
function parseCSV(content) {
  const lines = content.split('\n').filter(line => line.trim());
  const headers = lines[0].split(';').map(h => h.trim());
  
  return lines.slice(1).map(line => {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ';' && !inQuotes) {
        values.push(current.trim().replace(/^"|"$/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim().replace(/^"|"$/g, ''));
    
    const obj = {};
    headers.forEach((header, i) => {
      obj[header] = values[i] || '';
    });
    return obj;
  });
}

// Ler CSV
const csvPath = path.join(__dirname, 'data', 'Condominios.csv');
const csvContent = fs.readFileSync(csvPath, 'utf-8');
const records = parseCSV(csvContent);

// Processar registos
const condominios = records.map((row) => {
  const parseDate = (dateStr) => {
    if (!dateStr || dateStr.trim() === '') return null;
    try {
      const [day, month, year] = dateStr.split('-');
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    } catch {
      return null;
    }
  };

  return {
    userId: 1,
    codigo: row['Código']?.trim() || '',
    nome: row['Nome']?.trim() || '',
    nif: row['NIPC']?.trim() || null,
    morada: row['Morada']?.trim() || null,
    zonas: row['Zonas']?.trim() ? parseInt(row['Zonas']?.trim()) : null,
    numeroFracoes: row['Frações']?.trim() ? parseInt(row['Frações']?.trim()) : null,
    seguroColetivo: row['Seguro coletivo']?.trim().toLowerCase() === 'sim',
    iban: row['IBAN']?.trim() || null,
    estado: row['Estado']?.trim().toLowerCase() === 'ativo' ? 'ativo' : 'inativo',
    gestor: row['Gestor']?.trim() || null,
    inicioExercicio: parseDate(row['Início do exercício']?.trim()),
    fimExercicio: parseDate(row['Fim do exercício']?.trim()),
    ativo: true,
  };
});

// Gerar SQL
const sqlStatements = condominios.map((c) => {
  const values = [
    c.userId,
    `'${c.codigo.replace(/'/g, "''")}'`,
    `'${c.nome.replace(/'/g, "''")}'`,
    c.nif ? `'${c.nif.replace(/'/g, "''")}'` : 'NULL',
    c.morada ? `'${c.morada.replace(/'/g, "''")}'` : 'NULL',
    c.zonas || 'NULL',
    c.numeroFracoes || 'NULL',
    c.seguroColetivo ? '1' : '0',
    c.iban ? `'${c.iban.replace(/'/g, "''")}'` : 'NULL',
    `'${c.estado}'`,
    c.gestor ? `'${c.gestor.replace(/'/g, "''")}'` : 'NULL',
    c.inicioExercicio ? `'${c.inicioExercicio}'` : 'NULL',
    c.fimExercicio ? `'${c.fimExercicio}'` : 'NULL',
    '1',
  ];

  return `INSERT INTO condominios (userId, codigo, nome, nif, morada, zonas, numeroFracoes, seguroColetivo, iban, estado, gestor, inicioExercicio, fimExercicio, ativo)
VALUES (${values.join(', ')})
ON DUPLICATE KEY UPDATE
nome = VALUES(nome),
nif = VALUES(nif),
morada = VALUES(morada),
zonas = VALUES(zonas),
numeroFracoes = VALUES(numeroFracoes),
seguroColetivo = VALUES(seguroColetivo),
iban = VALUES(iban),
estado = VALUES(estado),
gestor = VALUES(gestor),
inicioExercicio = VALUES(inicioExercicio),
fimExercicio = VALUES(fimExercicio);`;
});

console.log('-- Seed script para importar condomínios do CSV');
console.log(`-- Total de registos: ${condominios.length}`);
console.log('');
sqlStatements.forEach((sql) => console.log(sql));
