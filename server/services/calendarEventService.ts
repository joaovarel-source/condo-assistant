import { getDb } from "../db";
import { assembleias } from "../../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export type CalendarEventType = "assembleia" | "sinistro" | "obra" | "inspecao" | "visita";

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

  // TODO: Add Sinistros
  // TODO: Add Obras
  // TODO: Add Inspeções
  // TODO: Add Visitas

  // Sort by start date ascending
  events.sort((a, b) => a.start.getTime() - b.start.getTime());

  return events;
}
