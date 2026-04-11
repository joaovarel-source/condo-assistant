import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { gerarRelatorioPDF } from '../pdf-generator';

export const relatoriosRouter = router({
  generatePDF: protectedProcedure
    .input(z.object({
      condominioId: z.number(),
      modulos: z.array(z.string()),
    }))
    .mutation(async ({ input }) => {
      try {
        const pdfBuffer = await gerarRelatorioPDF({
          condominioId: input.condominioId,
          modulos: input.modulos,
        });

        // Converter buffer para base64 para transmissão
        const base64 = pdfBuffer.toString('base64');
        return {
          success: true,
          pdf: base64,
          filename: `relatorio-condominio-${input.condominioId}-${new Date().getTime()}.pdf`,
        };
      } catch (error) {
        console.error('Erro ao gerar PDF:', error);
        throw new Error('Falha ao gerar relatório PDF');
      }
    }),
});
