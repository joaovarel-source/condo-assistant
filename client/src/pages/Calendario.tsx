import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CalendarEvent {
  id: string;
  type: "assembleia" | "ocorrencia" | "sinistro" | "obra" | "inspecao" | "visita";
  title: string;
  start: Date | string;
  end?: Date | string;
  referenceId: string;
  metadata: Record<string, any>;
}

type ViewType = "month" | "week";

export default function Calendario() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewType, setViewType] = useState<ViewType>("month");
  const [filterTipo, setFilterTipo] = useState<string>("todos");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  // Calcular intervalo de datas para query
  const dateRange = useMemo(() => {
    const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }, [currentDate]);

  const { data: events = [], isLoading } = trpc.calendar.getEvents.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  // Filtrar eventos
  const filteredEvents = useMemo(() => {
    return (events || []).filter((e: any) => {
      if (filterTipo && filterTipo !== "todos" && e.type !== filterTipo) return false;
      return true;
    });
  }, [events, filterTipo]);

  // Cores por tipo
  const getEventColor = (type: string, metadata?: any) => {
    if (type === "ocorrencia") {
      const urgencia = metadata?.urgencia || "media";
      switch (urgencia) {
        case "critica":
          return "bg-red-100 text-red-800";
        case "alta":
          return "bg-orange-100 text-orange-800";
        case "media":
          return "bg-yellow-100 text-yellow-800";
        case "baixa":
          return "bg-green-100 text-green-800";
        default:
          return "bg-yellow-100 text-yellow-800";
      }
    }
    switch (type) {
      case "assembleia":
        return "bg-blue-100 text-blue-800";
      case "sinistro":
        return "bg-red-100 text-red-800";
      case "obra":
        return "bg-orange-100 text-orange-800";
      case "inspecao":
        return "bg-purple-100 text-purple-800";
      case "visita":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Gerar dias do mês
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);

  // Obter eventos para um dia específico
  const getEventsForDay = (day: number) => {
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return filteredEvents.filter((e: any) => {
      const eventDate = new Date(e.start);
      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() === targetDate.getMonth() &&
        eventDate.getFullYear() === targetDate.getFullYear()
      );
    });
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const monthName = currentDate.toLocaleDateString("pt-PT", { month: "long", year: "numeric" });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendário</h1>
          <p className="text-muted-foreground mt-2">
            Visualize eventos e prazos do sistema
          </p>
        </div>
      </div>

      {/* Controles */}
      <div className="flex gap-4 items-center flex-wrap">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" disabled>
            {monthName}
          </Button>
          <Button variant="outline" size="sm" onClick={handleNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            variant={viewType === "month" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewType("month")}
          >
            Mês
          </Button>
          <Button
            variant={viewType === "week" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewType("week")}
          >
            Semana
          </Button>
        </div>

        <Select value={filterTipo} onValueChange={setFilterTipo}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filtrar por tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            <SelectItem value="ocorrencia">Ocorrências</SelectItem>
            <SelectItem value="assembleia">Assembleias</SelectItem>
            <SelectItem value="inspecao">Inspeções</SelectItem>
            <SelectItem value="visita">Visitas</SelectItem>
            <SelectItem value="obra">Obras</SelectItem>
            <SelectItem value="tarefa">Tarefas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Calendário */}
      {viewType === "month" && (
        <Card>
          <CardHeader>
            <CardTitle>Vista Mensal</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Carregando eventos...</div>
            ) : (
              <div className="space-y-4">
                {/* Cabeçalho dos dias da semana */}
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"].map((day) => (
                    <div key={day} className="text-center font-semibold text-sm">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Dias do mês */}
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: startingDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square bg-gray-50 rounded"></div>
                  ))}

                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dayEvents = getEventsForDay(day);
                    const isToday =
                      new Date().getDate() === day &&
                      new Date().getMonth() === currentDate.getMonth() &&
                      new Date().getFullYear() === currentDate.getFullYear();

                    return (
                      <div
                        key={day}
                        className={`aspect-square border rounded p-1 overflow-y-auto ${
                          isToday ? "bg-blue-50 border-blue-300" : "bg-white"
                        }`}
                      >
                        <div className="text-xs font-semibold mb-1">{day}</div>
                        <div className="space-y-0.5">
                          {dayEvents.slice(0, 2).map((event: any) => (
                            <div
                              key={event.id}
                              onClick={() => setSelectedEvent(event)}
                              className={`text-xs p-0.5 rounded cursor-pointer truncate ${getEventColor(
                                event.type,
                                event.metadata
                              )}`}
                            >
                              {event.title}
                            </div>
                          ))}
                          {dayEvents.length > 2 && (
                            <div className="text-xs text-gray-500">
                              +{dayEvents.length - 2} mais
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Vista Semanal */}
      {viewType === "week" && (
        <Card>
          <CardHeader>
            <CardTitle>Vista Semanal</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Carregando eventos...</div>
            ) : (
              <div className="space-y-2">
                {filteredEvents.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Sem eventos nesta semana
                  </div>
                ) : (
                  filteredEvents.map((event: any) => (
                    <div
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className={`p-3 rounded border cursor-pointer hover:shadow-md transition ${getEventColor(
                        event.type,
                        event.metadata
                      )}`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold">{event.title}</div>
                          <div className="text-xs mt-1">
                            {new Date(event.start).toLocaleDateString("pt-PT")}
                          </div>
                        </div>
                        <Badge variant="secondary">{event.type}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Detalhe do evento */}
      {selectedEvent && (
        <Card className="border-2 border-blue-300">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{selectedEvent.title}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedEvent(null)}
              >
                ✕
              </Button>
            </CardTitle>
            <CardDescription>
              <Badge className="mt-2">{selectedEvent.type}</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedEvent.type === "ocorrencia" ? (
              <>
                <div>
                  <span className="font-semibold">Prioridade:</span>
                  <Badge className="ml-2" variant="outline">
                    {selectedEvent.metadata.urgencia || "Média"}
                  </Badge>
                </div>
                <div>
                  <span className="font-semibold">Tipo:</span> {selectedEvent.metadata.tipo || "N/A"}
                </div>
                <div>
                  <span className="font-semibold">Data:</span>{" "}
                  {new Date(selectedEvent.start).toLocaleDateString("pt-PT")}
                </div>
                {selectedEvent.metadata.descricao && (
                  <div>
                    <span className="font-semibold">Descrição:</span>
                    <p className="text-sm mt-1">{selectedEvent.metadata.descricao}</p>
                  </div>
                )}
                <Button className="w-full mt-4" variant="outline">
                  Ver Detalhe
                </Button>
              </>
            ) : selectedEvent.type === "assembleia" ? (
              <>
                <div>
                  <span className="font-semibold">Tipo:</span> {selectedEvent.metadata.tipoReuniao}
                </div>
                <div>
                  <span className="font-semibold">Data:</span>{" "}
                  {new Date(selectedEvent.start).toLocaleDateString("pt-PT")}
                </div>
                {selectedEvent.metadata.hora && (
                  <div>
                    <span className="font-semibold">Hora:</span> {selectedEvent.metadata.hora}
                  </div>
                )}
                {selectedEvent.metadata.local && (
                  <div>
                    <span className="font-semibold">Local:</span> {selectedEvent.metadata.local}
                  </div>
                )}
                {selectedEvent.metadata.presidiu && (
                  <div>
                    <span className="font-semibold">Presidiu:</span> {selectedEvent.metadata.presidiu}
                  </div>
                )}
                {selectedEvent.metadata.observacoes && (
                  <div>
                    <span className="font-semibold">Observações:</span>
                    <p className="text-sm mt-1">{selectedEvent.metadata.observacoes}</p>
                  </div>
                )}
                <Button className="w-full mt-4" variant="outline">
                  Ver Detalhe
                </Button>
              </>
            ) : (
              <div className="text-muted-foreground">Evento não suportado</div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
