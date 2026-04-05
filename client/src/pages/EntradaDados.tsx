import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type InputType = "EMAIL" | "FINANCEIRO" | "OCORRENCIA" | "ASSEMBLEIA" | "NOTAS";

interface StructuredData {
  tipo: InputType;
  condominio: string;
  fracao: string;
  assunto: string;
  descricao: string;
  dadosExtraidos: {
    nomes: string[];
    datas: string[];
    valores: string[];
    locais: string[];
    intervenientes: string[];
  };
  estado: "por_analisar_externamente";
}

export default function EntradaDados() {
  const [tipo, setTipo] = useState<InputType>("EMAIL");
  const [condominio, setCondominio] = useState("");
  const [fracao, setFracao] = useState("");
  const [assunto, setAssunto] = useState("");
  const [descricao, setDescricao] = useState("");
  const [nomes, setNomes] = useState("");
  const [datas, setDatas] = useState("");
  const [valores, setValores] = useState("");
  const [locais, setLocais] = useState("");
  const [intervenientes, setIntervenientes] = useState("");
  const [copied, setCopied] = useState(false);

  const { data: condominios } = trpc.condominios.list.useQuery();

  const estruturadoData: StructuredData = {
    tipo,
    condominio,
    fracao,
    assunto,
    descricao,
    dadosExtraidos: {
      nomes: nomes.split("\n").filter(n => n.trim()),
      datas: datas.split("\n").filter(d => d.trim()),
      valores: valores.split("\n").filter(v => v.trim()),
      locais: locais.split("\n").filter(l => l.trim()),
      intervenientes: intervenientes.split("\n").filter(i => i.trim()),
    },
    estado: "por_analisar_externamente",
  };

  const estruturadoJson = JSON.stringify(estruturadoData, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(estruturadoJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Estrutura copiada para clipboard");
  };

  const handleReset = () => {
    setTipo("EMAIL");
    setCondominio("");
    setFracao("");
    setAssunto("");
    setDescricao("");
    setNomes("");
    setDatas("");
    setValores("");
    setLocais("");
    setIntervenientes("");
    toast.info("Formulário limpo");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Entrada de Dados</h1>
        <p className="text-muted-foreground mt-2">
          Estruture informações para análise externa. Nunca assume decisões.
        </p>
      </div>

      {/* Alert */}
      <Alert className="border-blue-200 bg-blue-50">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>Modo Manual Operacional:</strong> Estruture os dados abaixo. Copie a estrutura JSON, analise externamente (ChatGPT), e retorne com instruções de execução.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Formulário Estruturado</CardTitle>
            <CardDescription>
              Preencha todos os campos obrigatórios
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Tipo */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                TIPO *
              </label>
              <Select value={tipo} onValueChange={(v) => setTipo(v as InputType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EMAIL">EMAIL</SelectItem>
                  <SelectItem value="FINANCEIRO">FINANCEIRO</SelectItem>
                  <SelectItem value="OCORRENCIA">OCORRENCIA</SelectItem>
                  <SelectItem value="ASSEMBLEIA">ASSEMBLEIA</SelectItem>
                  <SelectItem value="NOTAS">NOTAS</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Condomínio */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                CONDOMÍNIO *
              </label>
              <Select value={condominio} onValueChange={setCondominio}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um condomínio" />
                </SelectTrigger>
                <SelectContent>
                  {condominios?.map(c => (
                    <SelectItem key={c.id} value={c.nome || `condo-${c.id}`}>
                      {c.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Fração */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                FRAÇÃO
              </label>
              <Input
                value={fracao}
                onChange={(e) => setFracao(e.target.value)}
                placeholder="ex: Apto 42, Loja 1"
              />
            </div>

            {/* Assunto */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                ASSUNTO *
              </label>
              <Input
                value={assunto}
                onChange={(e) => setAssunto(e.target.value)}
                placeholder="Título breve do assunto"
              />
            </div>

            {/* Descrição */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                DESCRIÇÃO *
              </label>
              <Textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descrição completa do assunto"
                rows={4}
              />
            </div>

            {/* Dados Extraídos */}
            <div className="pt-4 border-t">
              <h3 className="font-semibold mb-4">DADOS EXTRAÍDOS</h3>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Nomes (um por linha)
                  </label>
                  <Textarea
                    value={nomes}
                    onChange={(e) => setNomes(e.target.value)}
                    placeholder="João Silva&#10;Maria Santos"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Datas (um por linha)
                  </label>
                  <Textarea
                    value={datas}
                    onChange={(e) => setDatas(e.target.value)}
                    placeholder="2024-03-15&#10;2024-03-20"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Valores (um por linha)
                  </label>
                  <Textarea
                    value={valores}
                    onChange={(e) => setValores(e.target.value)}
                    placeholder="€500&#10;€1200"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Locais (um por linha)
                  </label>
                  <Textarea
                    value={locais}
                    onChange={(e) => setLocais(e.target.value)}
                    placeholder="Garagem B&#10;Telhado"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Intervenientes (um por linha)
                  </label>
                  <Textarea
                    value={intervenientes}
                    onChange={(e) => setIntervenientes(e.target.value)}
                    placeholder="Administrador&#10;Fornecedor"
                    rows={2}
                  />
                </div>
              </div>
            </div>

            {/* Botões */}
            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={handleReset} className="flex-1">
                Limpar
              </Button>
              <Button onClick={handleCopy} className="flex-1">
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copiar JSON
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Estrutura JSON</CardTitle>
            <CardDescription>
              Copie e analise externamente
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Status */}
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Estado</Badge>
                <Badge>Por Analisar Externamente</Badge>
              </div>

              {/* JSON Preview */}
              <div className="bg-muted p-4 rounded-lg overflow-auto max-h-96">
                <pre className="text-xs font-mono whitespace-pre-wrap break-words">
                  {estruturadoJson}
                </pre>
              </div>

              {/* Instructions */}
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Próximo passo:</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
                    <li>Copie o JSON acima</li>
                    <li>Cole no ChatGPT ou sistema de análise</li>
                    <li>Receba análise e instruções</li>
                    <li>Retorne com ação: "Criar ocorrência", "Redigir email", etc.</li>
                  </ol>
                </AlertDescription>
              </Alert>

              {/* Validation */}
              <div className="space-y-2 pt-4 border-t">
                <h4 className="font-semibold text-sm">Validação</h4>
                <div className="space-y-1 text-sm">
                  <div className={`flex items-center gap-2 ${tipo ? "text-green-600" : "text-red-600"}`}>
                    <span>{tipo ? "✓" : "✗"}</span> TIPO preenchido
                  </div>
                  <div className={`flex items-center gap-2 ${condominio ? "text-green-600" : "text-red-600"}`}>
                    <span>{condominio ? "✓" : "✗"}</span> CONDOMÍNIO preenchido
                  </div>
                  <div className={`flex items-center gap-2 ${assunto ? "text-green-600" : "text-red-600"}`}>
                    <span>{assunto ? "✓" : "✗"}</span> ASSUNTO preenchido
                  </div>
                  <div className={`flex items-center gap-2 ${descricao ? "text-green-600" : "text-red-600"}`}>
                    <span>{descricao ? "✓" : "✗"}</span> DESCRIÇÃO preenchida
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
