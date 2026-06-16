import { getDb } from "../db";
import {
  condominios,
  assembleias,
  ocorrencias,
  sinistros,
  obras,
  inspecoes,
  visitas,
  extintores,
} from "../../drizzle/schema";
import { and, eq, gte, lte, isNull, or, sql } from "drizzle-orm";

/**
 * Tipos de evento suportados no calendário unificado.
 * Mantenha sincronizado com client/src/pages/Calendario.tsx.
 */
export type CalendarEventType =
  | "assembleia"
  | "ocorrencia"
  | "sinistro"
  | "obra"
  | "inspecao"
  | "visita"
  | "extintor";

export interface CalendarEvent {
  id: string;
  type: CalendarEventType;
  title: string;
  start: Date;
  end?: Date;
  referenceId: string;
  condominioId: number;
  condominioNome: string;
  metadata: Record<string, any>;
}

/**
 * Mapa de cores indicativas usadas por urgência de ocorrências.
 * O frontend já tem a sua própria lógica, mas mantemos esta cópia
 * para que o detalhe possa ser pré-renderizado em emails/exports
 * sem depender do CSS do cliente.
 */
const URGENCIA_COLORS: Record<string, string> = {
  critica: "#ef4444",
  alta: "#f97316",
  media: "#eab308",
  baixa: "#22c55e",
};

/**
 * Constrói um intervalo SQL seguro para uma coluna de data,
 * só inclui se a coluna não for nula.
 */
function inRange<T>(
  column: any,
  startDate: Date,
  endDate: Date,
): any {
  return and(
    gte(column, startDate),
    lte(column, endDate),
  );
}

/**
 * Agrega eventos de todos os módulos relevantes num intervalo,
 * sempre filtrados pelo utilizador autenticado (via condominios.userId).
 *
 * Regras:
 *   - Cada módulo é envolvido em try/catch — se a tabela ainda não
 *     existir na BD (migração pendente) o calendário continua a
 *     funcionar para os outros tipos.
 *   - Soft-deletes (`deletedAt IS NOT NULL`) são ignorados.
 *   - O nome do condomínio vem do JOIN com `condominios`.
 *   - Se uma data principal for nula, o registo é ignorado.
 */
export async function getCalendarEvents(
  userId: number,
  startDate: Date,
  endDate: Date,
): Promise<CalendarEvent[]> {
  const db = await getDb();
  if (!db) return [];

  const events: CalendarEvent[] = [];

  // ---------- Assembleias ----------
  try {
    const rows = await db
      .select({
        id: assembleias.id,
        condominioId: assembleias.condominioId,
        condominioNome: condominios.nome,
        dataAssembleia: assembleias.dataAssembleia,
        hora: assembleias.hora,
        local: assembleias.local,
        tipoReuniao: assembleias.tipoReuniao,
        ordemTrabalhos: assembleias.ordemTrabalhos,
        observacoes: assembleias.observacoes,
        estado: assembleias.estado,
        presidiu: assembleias.presidiu,
      })
      .from(assembleias)
      .innerJoin(condominios, eq(condominios.id, assembleias.condominioId))
      .where(
        and(
          eq(condominios.userId, userId),
          inRange(assembleias.dataAssembleia, startDate, endDate),
        ),
      );

    for (const r of rows) {
      const start = new Date(r.dataAssembleia);
      if (r.hora && /^\d{1,2}:\d{2}$/.test(r.hora)) {
        const [h, m] = r.hora.split(":").map(Number);
        start.setHours(h, m, 0, 0);
      }
      events.push({
        id: `assembleia-${r.id}`,
        type: "assembleia",
        title: `${r.tipoReuniao || "Assembleia"}${r.hora ? ` — ${r.hora}` : ""}`,
        start,
        referenceId: String(r.id),
        condominioId: r.condominioId,
        condominioNome: r.condominioNome ?? "—",
        metadata: {
          local: r.local,
          tipoReuniao: r.tipoReuniao,
          hora: r.hora,
          presidiu: r.presidiu,
          ordemTrabalhos: r.ordemTrabalhos,
          observacoes: r.observacoes,
          estado: r.estado,
        },
      });
    }
  } catch (e) {
    console.warn("[calendar] Assembleias indisponíveis:", (e as Error).message);
  }

  // ---------- Ocorrências ----------
  try {
    const rows = await db
      .select({
        id: ocorrencias.id,
        condominioId: ocorrencias.condominioId,
        condominioNome: condominios.nome,
        dataAbertura: ocorrencias.dataAbertura,
        prazoConclusao: ocorrencias.prazoConclusao,
        dataConclusaoReal: ocorrencias.dataConclusaoReal,
        titulo: ocorrencias.titulo,
        descricao: ocorrencias.descricao,
        tipo: ocorrencias.tipo,
        urgencia: ocorrencias.urgencia,
        status: ocorrencias.status,
        estadoExecucao: ocorrencias.estadoExecucao,
      })
      .from(ocorrencias)
      .innerJoin(condominios, eq(condominios.id, ocorrencias.condominioId))
      .where(
        and(
          eq(condominios.userId, userId),
          // a ocorrência aparece se QUALQUER uma das suas datas relevantes
          // estiver dentro do intervalo (abertura, prazo ou conclusão real)
          or(
            inRange(ocorrencias.dataAbertura, startDate, endDate),
            inRange(ocorrencias.prazoConclusao, startDate, endDate),
            inRange(ocorrencias.dataConclusaoReal, startDate, endDate),
          ),
        ),
      );

    for (const r of rows) {
      // Prioridade da data: dataConclusaoReal > prazoConclusao > dataAbertura
      const principal = r.dataConclusaoReal ?? r.prazoConclusao ?? r.dataAbertura;
      if (!principal) continue;
      const start = new Date(principal);
      events.push({
        id: `ocorrencia-${r.id}`,
        type: "ocorrencia",
        title: `Ocorrência — ${r.titulo || "(sem título)"}`,
        start,
        referenceId: String(r.id),
        condominioId: r.condominioId,
        condominioNome: r.condominioNome ?? "—",
        metadata: {
          descricao: r.descricao,
          tipo: r.tipo,
          urgencia: r.urgencia,
          status: r.status,
          estadoExecucao: r.estadoExecucao,
          color: URGENCIA_COLORS[r.urgencia ?? "media"],
          dataAbertura: r.dataAbertura,
          prazoConclusao: r.prazoConclusao,
          dataConclusaoReal: r.dataConclusaoReal,
        },
      });
    }
  } catch (e) {
    console.warn("[calendar] Ocorrências indisponíveis:", (e as Error).message);
  }

  // ---------- Sinistros ----------
  try {
    const rows = await db
      .select({
        id: sinistros.id,
        condominioId: sinistros.condominioId,
        condominioNome: condominios.nome,
        dataParticipacao: sinistros.dataParticipacao,
        dataSinistro: sinistros.dataSinistro,
        agendamentoPeritagem: sinistros.agendamentoPeritagem,
        seguradora: sinistros.seguradora,
        tipoSinistro: sinistros.tipoSinistro,
        numeroProcessoSeguradora: sinistros.numeroProcessoSeguradora,
        descricao: sinistros.descricao,
        estado: sinistros.estado,
        localizacao: sinistros.localizacao,
      })
      .from(sinistros)
      .innerJoin(condominios, eq(condominios.id, sinistros.condominioId))
      .where(
        and(
          eq(condominios.userId, userId),
          isNull(sinistros.deletedAt),
          or(
            inRange(sinistros.dataParticipacao, startDate, endDate),
            inRange(sinistros.dataSinistro, startDate, endDate),
            inRange(sinistros.agendamentoPeritagem, startDate, endDate),
          ),
        ),
      );

    for (const r of rows) {
      const principal = r.dataParticipacao ?? r.dataSinistro ?? r.agendamentoPeritagem;
      if (!principal) continue;
      const titulo =
        r.tipoSinistro ||
        (r.numeroProcessoSeguradora ? `Sinistro ${r.numeroProcessoSeguradora}` : "Sinistro");
      events.push({
        id: `sinistro-${r.id}`,
        type: "sinistro",
        title: `${titulo}${r.seguradora ? ` — ${r.seguradora}` : ""}`,
        start: new Date(principal),
        referenceId: String(r.id),
        condominioId: r.condominioId,
        condominioNome: r.condominioNome ?? "—",
        metadata: {
          dataParticipacao: r.dataParticipacao,
          dataSinistro: r.dataSinistro,
          agendamentoPeritagem: r.agendamentoPeritagem,
          seguradora: r.seguradora,
          tipoSinistro: r.tipoSinistro,
          numeroProcesso: r.numeroProcessoSeguradora,
          descricao: r.descricao,
          estado: r.estado,
          localizacao: r.localizacao,
        },
      });
    }
  } catch (e) {
    console.warn("[calendar] Sinistros indisponíveis:", (e as Error).message);
  }

  // ---------- Obras ----------
  try {
    const rows = await db
      .select({
        id: obras.id,
        condominioId: obras.condominioId,
        condominioNome: condominios.nome,
        dataInicioObra: obras.dataInicioObra,
        dataTermino: obras.dataTermino,
        dataPedidoOrcamentos: obras.dataPedidoOrcamentos,
        descricaoObra: obras.descricaoObra,
        empresas: obras.empresas,
        valorOrcamento: obras.valorOrcamento,
        estado: obras.estado,
        localOcorrencia: obras.localOcorrencia,
        observacoes: obras.observacoes,
      })
      .from(obras)
      .innerJoin(condominios, eq(condominios.id, obras.condominioId))
      .where(
        and(
          eq(condominios.userId, userId),
          isNull(obras.deletedAt),
          or(
            inRange(obras.dataInicioObra, startDate, endDate),
            inRange(obras.dataTermino, startDate, endDate),
            inRange(obras.dataPedidoOrcamentos, startDate, endDate),
          ),
        ),
      );

    for (const r of rows) {
      const principal = r.dataInicioObra ?? r.dataPedidoOrcamentos ?? r.dataTermino;
      if (!principal) continue;
      events.push({
        id: `obra-${r.id}`,
        type: "obra",
        title: `Obra — ${truncate(r.descricaoObra, 60)}`,
        start: new Date(principal),
        end: r.dataTermino ? new Date(r.dataTermino) : undefined,
        referenceId: String(r.id),
        condominioId: r.condominioId,
        condominioNome: r.condominioNome ?? "—",
        metadata: {
          descricaoObra: r.descricaoObra,
          empresas: r.empresas,
          valorOrcamento: r.valorOrcamento,
          estado: r.estado,
          localOcorrencia: r.localOcorrencia,
          dataInicioObra: r.dataInicioObra,
          dataTermino: r.dataTermino,
          observacoes: r.observacoes,
        },
      });
    }
  } catch (e) {
    console.warn("[calendar] Obras indisponíveis:", (e as Error).message);
  }

  // ---------- Inspeções ----------
  try {
    const rows = await db
      .select({
        id: inspecoes.id,
        condominioId: inspecoes.condominioId,
        condominioNome: condominios.nome,
        dataProximaInspecao: inspecoes.dataProximaInspecao,
        dataUltimaInspecao: inspecoes.dataUltimaInspecao,
        dataInspecao: inspecoes.dataInspecao,
        categoria: inspecoes.categoria,
        entidadeEmpresa: inspecoes.entidadeEmpresa,
        tecnico: inspecoes.tecnico,
        diasAteProximaInspecao: inspecoes.diasAteProximaInspecao,
        estado: inspecoes.estado,
        resultado: inspecoes.resultado,
        obrigatoria: inspecoes.obrigatoria,
      })
      .from(inspecoes)
      .innerJoin(condominios, eq(condominios.id, inspecoes.condominioId))
      .where(
        and(
          eq(condominios.userId, userId),
          isNull(inspecoes.deletedAt),
          or(
            inRange(inspecoes.dataProximaInspecao, startDate, endDate),
            inRange(inspecoes.dataInspecao, startDate, endDate),
          ),
        ),
      );

    for (const r of rows) {
      const principal = r.dataProximaInspecao ?? r.dataInspecao;
      if (!principal) continue;
      const titulo = `${humanizeCategoria(r.categoria)}${
        r.entidadeEmpresa ? ` — ${r.entidadeEmpresa}` : ""
      }`;
      events.push({
        id: `inspecao-${r.id}`,
        type: "inspecao",
        title: titulo,
        start: new Date(principal),
        referenceId: String(r.id),
        condominioId: r.condominioId,
        condominioNome: r.condominioNome ?? "—",
        metadata: {
          categoria: r.categoria,
          entidadeEmpresa: r.entidadeEmpresa,
          tecnico: r.tecnico,
          dataUltimaInspecao: r.dataUltimaInspecao,
          dataProximaInspecao: r.dataProximaInspecao,
          diasAteProximaInspecao: r.diasAteProximaInspecao,
          estado: r.estado,
          resultado: r.resultado,
          obrigatoria: r.obrigatoria,
          urgente:
            r.diasAteProximaInspecao !== null &&
            r.diasAteProximaInspecao !== undefined &&
            r.diasAteProximaInspecao <= 30,
        },
      });
    }
  } catch (e) {
    console.warn("[calendar] Inspeções indisponíveis:", (e as Error).message);
  }

  // ---------- Visitas ----------
  try {
    const rows = await db
      .select({
        id: visitas.id,
        condominioId: visitas.condominioId,
        condominioNome: condominios.nome,
        dataVisita: visitas.dataVisita,
        visitante: visitas.visitante,
        motivo: visitas.motivo,
        horaEntrada: visitas.horaEntrada,
        horaSaida: visitas.horaSaida,
        responsavel: visitas.responsavel,
        observacoes: visitas.observacoes,
      })
      .from(visitas)
      .innerJoin(condominios, eq(condominios.id, visitas.condominioId))
      .where(
        and(
          eq(condominios.userId, userId),
          inRange(visitas.dataVisita, startDate, endDate),
        ),
      );

    for (const r of rows) {
      const start = new Date(r.dataVisita);
      if (r.horaEntrada && /^\d{1,2}:\d{2}$/.test(r.horaEntrada)) {
        const [h, m] = r.horaEntrada.split(":").map(Number);
        start.setHours(h, m, 0, 0);
      }
      events.push({
        id: `visita-${r.id}`,
        type: "visita",
        title: `Visita — ${r.visitante}`,
        start,
        referenceId: String(r.id),
        condominioId: r.condominioId,
        condominioNome: r.condominioNome ?? "—",
        metadata: {
          visitante: r.visitante,
          motivo: r.motivo,
          horaEntrada: r.horaEntrada,
          horaSaida: r.horaSaida,
          responsavel: r.responsavel,
          observacoes: r.observacoes,
        },
      });
    }
  } catch (e) {
    console.warn("[calendar] Visitas indisponíveis:", (e as Error).message);
  }

  // ---------- Extintores (validade) ----------
  try {
    const rows = await db
      .select({
        id: extintores.id,
        condominioId: extintores.condominioId,
        condominioNome: condominios.nome,
        validaAte: extintores.validaAte,
        diasAteProximaInspecao: extintores.diasAteProximaInspecao,
        tipo: extintores.tipo,
        empresa: extintores.empresa,
        contactos: extintores.contactos,
        tecnico: extintores.tecnico,
        observacoes: extintores.observacoes,
      })
      .from(extintores)
      .innerJoin(condominios, eq(condominios.id, extintores.condominioId))
      .where(
        and(
          eq(condominios.userId, userId),
          isNull(extintores.deletedAt),
          inRange(extintores.validaAte, startDate, endDate),
        ),
      );

    for (const r of rows) {
      const dias = r.diasAteProximaInspecao;
      const estado =
        dias !== null && dias !== undefined && dias <= 0
          ? "vencido"
          : dias !== null && dias !== undefined && dias <= 30
            ? "perto_vencimento"
            : "valido";
      events.push({
        id: `extintor-${r.id}`,
        type: "extintor",
        title: `Validade: ${r.tipo || "Extintor"}${r.empresa ? ` — ${r.empresa}` : ""}`,
        start: new Date(r.validaAte),
        referenceId: String(r.id),
        condominioId: r.condominioId,
        condominioNome: r.condominioNome ?? "—",
        metadata: {
          tipo: r.tipo,
          empresa: r.empresa,
          contactos: r.contactos,
          tecnico: r.tecnico,
          observacoes: r.observacoes,
          validaAte: r.validaAte,
          diasAteProximaInspecao: dias,
          estado,
        },
      });
    }
  } catch (e) {
    console.warn("[calendar] Extintores indisponíveis:", (e as Error).message);
  }

  // ---------- Ordenar por data crescente ----------
  events.sort((a, b) => a.start.getTime() - b.start.getTime());
  return events;
}

// =====================================================================
// Helpers
// =====================================================================

function truncate(text: string | null | undefined, max: number): string {
  if (!text) return "(sem descrição)";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

const CATEGORIA_LABELS: Record<string, string> = {
  gas: "Inspeção de Gás",
  elevadores: "Inspeção de Elevadores",
  scie_incendio: "Inspeção SCIE Incêndio",
  eletricidade: "Inspeção Eletricidade",
  carregamento_ve: "Inspeção Carregamento VE",
  avac_ventilacao: "Inspeção AVAC/Ventilação",
  outros: "Inspeção (Outros)",
};

function humanizeCategoria(cat: string | null | undefined): string {
  if (!cat) return "Inspeção";
  return CATEGORIA_LABELS[cat] ?? `Inspeção — ${cat}`;
}

// `sql` import kept for potential future extensions (raw fragments)
void sql;
