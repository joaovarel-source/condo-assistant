import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const MODULOS = [
  { id: 'assembleias', label: 'Assembleias' },
  { id: 'atas', label: 'Atas' },
  { id: 'extintores', label: 'Extintores / Equipamentos' },
  { id: 'faturacao', label: 'Faturação' },
  { id: 'ocorrencias', label: 'Ocorrências' },
  { id: 'inspecoes', label: 'Inspeções' },
  { id: 'judicial', label: 'Judicial' },
  { id: 'obras', label: 'Obras' },
  { id: 'sinistros', label: 'Sinistros' },
  { id: 'quotaExtra', label: 'Quota Extra' },
  { id: 'contratos', label: 'Contratos' },
  { id: 'chaves', label: 'Chaves' },
  { id: 'fornecedores', label: 'Fornecedores' },
];

export default function Relatorios() {
  const [condominioId, setCondominioId] = useState<string>('');
  const [modulosSelecionados, setModulosSelecionados] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: condominios } = trpc.condominios.listar.useQuery();

  const generatePDF = trpc.relatorios.generatePDF.useMutation({
    onSuccess: (data) => {
      // Converter base64 para blob e fazer download
      const byteCharacters = atob(data.pdf);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = data.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Relatório PDF gerado com sucesso!');
      setIsGenerating(false);
    },
    onError: (error) => {
      toast.error(`Erro ao gerar relatório: ${error.message}`);
      setIsGenerating(false);
    },
  });

  const handleToggleModulo = (moduloId: string) => {
    setModulosSelecionados(prev =>
      prev.includes(moduloId)
        ? prev.filter(m => m !== moduloId)
        : [...prev, moduloId]
    );
  };

  const handleSelectAll = () => {
    if (modulosSelecionados.length === MODULOS.length) {
      setModulosSelecionados([]);
    } else {
      setModulosSelecionados(MODULOS.map(m => m.id));
    }
  };

  const handleGenerate = () => {
    if (!condominioId) {
      toast.error('Selecione um condomínio');
      return;
    }
    if (modulosSelecionados.length === 0) {
      toast.error('Selecione pelo menos um módulo');
      return;
    }
    setIsGenerating(true);
    generatePDF.mutate({
      condominioId: Number(condominioId),
      modulos: modulosSelecionados,
    });
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Relatórios PDF</h1>
        <p className="text-muted-foreground text-sm mt-1">Gerar relatório por condomínio com seleção de módulos</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configurar Relatório</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Select Condomínio */}
          <div>
            <Label htmlFor="condominio" className="text-sm font-medium mb-2 block">
              Condomínio <span className="text-red-500">*</span>
            </Label>
            <select
              id="condominio"
              value={condominioId}
              onChange={(e) => setCondominioId(e.target.value)}
              className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Selecionar condomínio...</option>
              {condominios?.map((c: any) => (
                <option key={c.id} value={String(c.id)}>
                  {c.nome || c.name || `Condomínio ID: ${c.id}`}
                </option>
              ))}
            </select>
          </div>

          {/* Módulos */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-medium">Módulos a incluir</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSelectAll}
                className="text-xs h-7"
              >
                {modulosSelecionados.length === MODULOS.length ? 'Desselecionar todos' : 'Selecionar todos'}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {MODULOS.map((modulo) => (
                <div key={modulo.id} className="flex items-center gap-2">
                  <Checkbox
                    id={modulo.id}
                    checked={modulosSelecionados.includes(modulo.id)}
                    onCheckedChange={() => handleToggleModulo(modulo.id)}
                  />
                  <Label htmlFor={modulo.id} className="text-sm cursor-pointer">
                    {modulo.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Botão Gerar */}
          <div className="pt-2">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !condominioId || modulosSelecionados.length === 0}
              className="w-full"
            >
              {isGenerating ? 'A gerar PDF...' : 'Gerar Relatório PDF'}
            </Button>
            {modulosSelecionados.length > 0 && (
              <p className="text-xs text-muted-foreground mt-2 text-center">
                {modulosSelecionados.length} módulo(s) selecionado(s)
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
