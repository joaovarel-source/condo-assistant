import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getCalendarEvents } from "../services/calendarEventService";

export const calendarRouter = router({
  getEvents: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      const events = await getCalendarEvents(
        String(ctx.user.id),
        input.startDate,
        input.endDate
      );
      return events;
    }),
});
