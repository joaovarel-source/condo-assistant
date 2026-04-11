import { PDFDocument, rgb } from 'pdf-lib';
import { getDb } from './db';
import { condominios, assembleias, atas, extintores, faturacao, ocorrencias, inspecoes, judicial, obras, sinistros, quotaExtra, contratos, chavesRegistos, fornecedores } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

export interface RelatorioOptions {
  condominioId: number;
  modulos: string[];
}

export async function gerarRelatorioPDF(options: RelatorioOptions): Promise<Buffer> {
  const { condominioId, modulos } = options;
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // Buscar condomínio
  const condominio = await db.select().from(condominios).where(eq(condominios.id, condominioId)).limit(1);
  if (!condominio.length) throw new Error('Condomínio não encontrado');

  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595, 842]); // A4
  let yPosition = 750;

  const addText = (text: string, fontSize: number = 12, _bold: boolean = false) => {
    if (yPosition < 50) {
      page = pdfDoc.addPage([595, 842]);
      yPosition = 750;
    }
    page.drawText(text, {
      x: 50,
      y: yPosition,
      size: fontSize,
      color: rgb(0, 0, 0),
    });
    yPosition -= fontSize + 5;
  };

  // Título
  addText(`Relatório do Condomínio - ${condominio[0].nome}`, 18);
  yPosition -= 10;

  // Data de geração
  addText(`Gerado em: ${new Date().toLocaleDateString('pt-PT')}`, 10);
  yPosition -= 15;

  // Processar módulos selecionados
  if (modulos.includes('assembleias')) {
    addText('ASSEMBLEIAS', 14);
    const data = await db.select().from(assembleias).where(eq(assembleias.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.tipo} | ${item.data || 'N/A'} | ${item.local || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('atas')) {
    addText('ATAS', 14);
    const data = await db.select().from(atas).where(eq(atas.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.tipo} | ${item.data || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('extintores')) {
    addText('EXTINTORES / EQUIPAMENTOS', 14);
    const data = await db.select().from(extintores).where(eq(extintores.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.localizacao || 'N/A'} | ${item.tipo || 'N/A'} | ${item.dataProxRevistoria || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('faturacao')) {
    addText('FATURAÇÃO', 14);
    const data = await db.select().from(faturacao).where(eq(faturacao.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.dataDocumento || 'N/A'} | ${item.fornecedor || 'N/A'} | €${item.valor || 0}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('ocorrencias')) {
    addText('OCORRÊNCIAS', 14);
    const data = await db.select().from(ocorrencias).where(eq(ocorrencias.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.titulo || 'N/A'} | ${item.tipo || 'N/A'} | ${item.urgencia || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('inspecoes')) {
    addText('INSPEÇÕES', 14);
    const data = await db.select().from(inspecoes).where(eq(inspecoes.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.tipoInspecao || 'N/A'} | ${item.dataInspecao || 'N/A'} | ${item.estado || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('judicial')) {
    addText('PROCESSOS JUDICIAIS', 14);
    const data = await db.select().from(judicial).where(eq(judicial.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.tipo || 'N/A'} | ${item.estado || 'N/A'} | ${item.dataParticipacao || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('obras')) {
    addText('OBRAS', 14);
    const data = await db.select().from(obras).where(eq(obras.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.titulo || 'N/A'} | ${item.estadoExecucao || 'N/A'} | ${item.dataInicio || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('sinistros')) {
    addText('SINISTROS', 14);
    const data = await db.select().from(sinistros).where(eq(sinistros.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.titulo || 'N/A'} | ${item.tipo || 'N/A'} | ${item.estado || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('quotaExtra')) {
    addText('QUOTA EXTRA', 14);
    const data = await db.select().from(quotaExtra).where(eq(quotaExtra.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.descricao || 'N/A'} | €${item.valorTotal || 0}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('contratos')) {
    addText('CONTRATOS', 14);
    const data = await db.select().from(contratos).where(eq(contratos.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.tipoServico || 'N/A'} | ${item.temContrato ? 'Sim' : 'Não'} | ${item.tempoRescisao || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('chaves')) {
    addText('CHAVES', 14);
    const data = await db.select().from(chavesRegistos).where(eq(chavesRegistos.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.data || 'N/A'} | ${item.levantou || 'N/A'} | ${item.entrega || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  if (modulos.includes('fornecedores')) {
    addText('FORNECEDORES', 14);
    const data = await db.select().from(fornecedores).where(eq(fornecedores.condominioId, condominioId)).limit(100);
    if (data.length === 0) {
      addText('Sem registos');
    } else {
      data.forEach((item: any) => {
        addText(`- ${item.nome || 'N/A'} | ${item.servico || 'N/A'} | ${item.contacto || 'N/A'}`);
      });
    }
    yPosition -= 10;
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}
