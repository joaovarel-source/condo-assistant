import { getDb } from "../db";
import { assembleias, ocorrencias } from "../../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export type CalendarEventType = "assembleia" | "ocorrencia" | "sinistro" | "obra" | "inspecao" | "visita";

export interface CalendarEvent {
  id: string;
  type: CalendarEventType;
  title: string;
  start: Date;
  end?: Date;
  referenceId: string;
  metadata: Record<string, any>;
}

export async function getCalendarEvents(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<CalendarEvent[]> {
  const db = await getDb();
  if (!db) return [];
  
  const events: CalendarEvent[] = [];

  // Get Assembleias
  const assembleiasData = await db
    .select()
    .from(assembleias)
    .where(
      and(
        gte(assembleias.dataAssembleia, startDate),
        lte(assembleias.dataAssembleia, endDate)
      )
    );

  for (const assembleia of assembleiasData) {
    // Combine date + time for start
    const startDateTime = new Date(assembleia.dataAssembleia);
    if (assembleia.hora) {
      const [hours, minutes] = assembleia.hora.split(":").map(Number);
      startDateTime.setHours(hours, minutes, 0, 0);
    }

    events.push({
      id: `assembleia-${assembleia.id}`,
      type: "assembleia",
      title: `${assembleia.tipoReuniao || "Assembleia"} - ${assembleia.hora || ""}`,
      start: startDateTime,
      referenceId: String(assembleia.id),
      metadata: {
        local: assembleia.local,
        presidiu: assembleia.presidiu,
        observacoes: assembleia.observacoes,
        tipoReuniao: assembleia.tipoReuniao,
        hora: assembleia.hora,
        condominioId: assembleia.condominioId,
      },
    });
  }

  // Get Ocorrências
  const ocorrenciasData = await db
    .select()
    .from(ocorrencias)
    .where(
      and(
        gte(ocorrencias.dataAbertura, startDate),
        lte(ocorrencias.dataAbertura, endDate)
      )
    );

  const priorityColors: Record<string, string> = {
    critica: "#ef4444",
    alta: "#f97316",
    media: "#eab308",
    baixa: "#22c55e",
  };

  for (const ocorrencia of ocorrenciasData) {
    if (!ocorrencia.dataAbertura) continue;
    events.push({
      id: `ocorrencia-${ocorrencia.id}`,
      type: "ocorrencia",
      title: `Ocorrência - ${ocorrencia.titulo || "Sem título"}`,
      start: ocorrencia.dataAbertura,
      referenceId: String(ocorrencia.id),
      metadata: {
        descricao: ocorrencia.descricao,
        tipo: ocorrencia.tipo,
        urgencia: ocorrencia.urgencia,
        color: priorityColors[ocorrencia.urgencia || "media"] || "#eab308",
        condominioId: ocorrencia.condominioId,
      },
    });
  }

  // TODO: Add Sinistros
  // TODO: Add Obras
  // TODO: Add Inspeções
  // TODO: Add Visitas

  // Sort by start date ascending
  events.sort((a, b) => a.start.getTime() - b.start.getTime());

  return events;
}
