import { getDb } from "./db";
import { and, between, eq } from "drizzle-orm";

export interface CalendarEvent {
  id: string;
  tipo: "ocorrencia" | "assembleia" | "inspecao" | "visita" | "obra" | "extintor";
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
    const db = await getDb() as any;
    if (!db) return events;

    // Ocorrências - usar prazoConclusao ou dataConclusaoReal
    try {
      const ocorrenciasData = await db.query.ocorrencias.findMany({
        where: (occ: any) => {
          const eventDate = occ.dataConclusaoReal || occ.prazoConclusao;
          return eventDate ? and(
            eq(occ.userId, userId),
            between(eventDate, startDate, endDate)
          ) : undefined;
        },
      });

      if (Array.isArray(ocorrenciasData) && ocorrenciasData.length > 0) {
        for (const occ of ocorrenciasData) {
          // Usar dataConclusaoReal se existir, senão usar prazoConclusao
          const eventDate = occ.dataConclusaoReal ? new Date(occ.dataConclusaoReal) : new Date(occ.prazoConclusao);
          
          events.push({
            id: `occ-${occ.id}`,
            tipo: "ocorrencia",
            titulo: occ.titulo || "Ocorrência",
            data: eventDate,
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
      const assembleiasData = await db.query.assembleias.findMany({
        where: (asm: any) => and(
          eq(asm.userId, userId),
          between(asm.dataAssembleia, startDate, endDate)
        ),
      });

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

    // Inspeções - usar dataProximaInspecao como data principal
    try {
      const inspecoesData = await db.query.inspecoes.findMany({
        where: (ins: any) => ins.dataProximaInspecao ? and(
          between(ins.dataProximaInspecao, startDate, endDate)
        ) : undefined,
      });

      if (Array.isArray(inspecoesData) && inspecoesData.length > 0) {
        for (const ins of inspecoesData) {
          if (ins.dataProximaInspecao) {
            const tipoLabel: Record<string, string> = {
              gas: "Inspeção de Gás",
              elevadores: "Inspeção de Elevadores",
              scie_incendio: "Inspeção SCIE Incêndio",
              eletricidade: "Inspeção Eletricidade",
              carregamento_ve: "Inspeção Carregamento VE",
              avac_ventilacao: "Inspeção AVAC/Ventilação",
              outros: "Inspeção Outros",
            };
            
            events.push({
              id: `ins-${ins.id}`,
              tipo: "inspecao",
              titulo: `${tipoLabel[ins.tipoInspecao] || "Inspeção"} - ${ins.entidadeEmpresa || "Sem empresa"}`,
              data: new Date(ins.dataProximaInspecao),
              condominioId: ins.condominioId,
              nomeCondominio: "Condomínio",
              estado: ins.estado,
              descricao: `Técnico: ${ins.tecnico || "N/A"} | Dias até inspeção: ${ins.diasAteProximaInspecao || "N/A"}`,
              urgencia: ins.diasAteProximaInspecao && ins.diasAteProximaInspecao < 30 ? "alta" : undefined,
            });
          }
        }
      }
    } catch (e) {
      console.log("Tabela inspecoes não disponível ou erro na query");
    }

    // Visitas
    try {
      const visitasData = await db.query.visitas.findMany({
        where: (vis: any) => and(
          eq(vis.userId, userId),
          between(vis.dataVisita, startDate, endDate)
        ),
      });

      if (Array.isArray(visitasData) && visitasData.length > 0) {
        for (const vis of visitasData) {
          events.push({
            id: `vis-${vis.id}`,
            tipo: "visita",
            titulo: vis.titulo || "Visita",
            data: new Date(vis.dataVisita),
            condominioId: vis.condominioId,
            nomeCondominio: "Condomínio",
            estado: vis.estado,
            descricao: vis.descricao,
          });
        }
      }
    } catch (e) {
      console.log("Tabela visitas não disponível ou erro na query");
    }

    // Obras
    try {
      const obrasData = await db.query.obras.findMany({
        where: (obr: any) => and(
          eq(obr.userId, userId),
          between(obr.dataInicioObra, startDate, endDate)
        ),
      });

      if (Array.isArray(obrasData) && obrasData.length > 0) {
        for (const obr of obrasData) {
          events.push({
            id: `obr-${obr.id}`,
            tipo: "obra",
            titulo: obr.descricaoObra || "Obra",
            data: new Date(obr.dataInicioObra),
            dataFim: obr.dataTermino ? new Date(obr.dataTermino) : undefined,
            condominioId: obr.condominioId,
            nomeCondominio: "Condomínio",
            estado: obr.estado,
            descricao: obr.observacoes,
          });
        }
      }
    } catch (e) {
      console.log("Tabela obras não disponível ou erro na query");
    }

    // Extintores / Equipamentos
    try {
      const extintoresData = await db.query.extintores.findMany({
        where: (ext: any) => and(
          eq(ext.userId, userId),
          between(ext.validaAte, startDate, endDate)
        ),
      });

      if (Array.isArray(extintoresData) && extintoresData.length > 0) {
        for (const ext of extintoresData) {
          events.push({
            id: `ext-${ext.id}`,
            tipo: "extintor",
            titulo: `${ext.tipo || "Extintor"} - ${ext.empresa || ""}`,
            data: new Date(ext.validaAte),
            condominioId: ext.condominioId,
            nomeCondominio: "Condomínio",
            estado: ext.diasAteProximaInspecao && ext.diasAteProximaInspecao <= 0 ? "vencido" : ext.diasAteProximaInspecao && ext.diasAteProximaInspecao <= 30 ? "perto_vencimento" : "válido",
            descricao: ext.observacoes,
          });
        }
      }
    } catch (e) {
      console.log("Tabela extintores não disponível ou erro na query");
    }
  } catch (error) {
    console.error("Erro ao obter eventos do calendário:", error);
  }

  return events.sort((a, b) => a.data.getTime() - b.data.getTime());
}
