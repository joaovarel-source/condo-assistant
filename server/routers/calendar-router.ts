import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getCalendarEvents } from "../services/calendarEventService";

export const calendarRouter = router({
  getEvents: protectedProcedure
    .input(
      z.object({
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
      }),
    )
    .query(async ({ input, ctx }) => {
      // ctx.user.id é numérico (auto-incremento). Garantir o tipo no
      // limite, em vez de usar String(...) e deixar o serviço fazer
      // queries que assumem number.
      const userId = Number(ctx.user.id);
      if (!Number.isInteger(userId) || userId <= 0) {
        return [];
      }
      return getCalendarEvents(userId, input.startDate, input.endDate);
    }),
});
