import { getDb } from "./db";

export interface CalendarEvent {
  id: string;
  tipo: "ocorrencia" | "assembleia" | "inspecao" | "visita" | "obra" | "tarefa";
  titulo: string;
  data: Date;
  dataFim?: Date;
  condominioId: number;
  nomeCondominio: string;
  estado?: string;
  descricao?: string;
  urgencia?: string;
}

export async function getCalendarEvents(
  userId: number,
  startDate: Date,
  endDate: Date
): Promise<CalendarEvent[]> {
  const events: CalendarEvent[] = [];

  try {
    const db = await getDb();

    // Ocorrências
    try {
      const ocorrenciasData = await db.execute(`
        SELECT id, titulo, prazoConclusao, condominioId, estadoExecucao, descricao, urgencia
        FROM ocorrencias
        WHERE userId = ? AND prazoConclusao BETWEEN ? AND ?
      `, [userId, startDate, endDate]);

      if (Array.isArray(ocorrenciasData) && ocorrenciasData.length > 0) {
        for (const occ of ocorrenciasData) {
          events.push({
            id: `occ-${occ.id}`,
            tipo: "ocorrencia",
            titulo: occ.titulo || "Ocorrência",
            data: new Date(occ.prazoConclusao),
            condominioId: occ.condominioId,
            nomeCondominio: "Condomínio",
            estado: occ.estadoExecucao,
            descricao: occ.descricao,
            urgencia: occ.urgencia,
          });
        }
      }
    } catch (e) {
      console.log("Tabela ocorrencias não disponível ou erro na query");
    }

    // Assembleias
    try {
      const assembleiasData = await db.execute(`
        SELECT id, titulo, dataAssembleia, condominioId, estado, descricao
        FROM assembleias
        WHERE userId = ? AND dataAssembleia BETWEEN ? AND ?
      `, [userId, startDate, endDate]);

      if (Array.isArray(assembleiasData) && assembleiasData.length > 0) {
        for (const asm of assembleiasData) {
          events.push({
            id: `asm-${asm.id}`,
            tipo: "assembleia",
            titulo: asm.titulo || "Assembleia",
            data: new Date(asm.dataAssembleia),
            condominioId: asm.condominioId,
            nomeCondominio: "Condomínio",
            estado: asm.estado,
            descricao: asm.descricao,
          });
        }
      }
    } catch (e) {
      console.log("Tabela assembleias não disponível ou erro na query");
    }

    // Tarefas
    try {
      const tarefasData = await db.execute(`
        SELECT id, titulo, dataPrazo, condominioId, estado, descricao
        FROM tarefas
        WHERE userId = ? AND dataPrazo BETWEEN ? AND ?
      `, [userId, startDate, endDate]);

      if (Array.isArray(tarefasData) && tarefasData.length > 0) {
        for (const tar of tarefasData) {
          events.push({
            id: `tar-${tar.id}`,
            tipo: "tarefa",
            titulo: tar.titulo || "Tarefa",
            data: new Date(tar.dataPrazo),
            condominioId: tar.condominioId,
            nomeCondominio: "Condomínio",
            estado: tar.estado,
            descricao: tar.descricao,
          });
        }
      }
    } catch (e) {
      console.log("Tabela tarefas não disponível ou erro na query");
    }
  } catch (error) {
    console.error("Erro ao obter eventos do calendário:", error);
  }

  return events.sort((a, b) => a.data.getTime() - b.data.getTime());
}
