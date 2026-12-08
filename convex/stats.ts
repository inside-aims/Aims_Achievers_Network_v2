import { query } from "./_generated/server";
import { votesByNominee } from "./internal/aggregates";

/**
 * Public headline numbers for the home page: events run, votes cast,
 * tickets sold and campuses reached. Only events with a public page
 * (live or closed) count, so the numbers match what visitors can see.
 * Vote totals come from the votesByNominee aggregate and ticket totals
 * from the denormalized quantitySold, so no vote or ticket rows are read.
 */
export const publicTotals = query({
  args: {},
  handler: async (ctx) => {
    const [live, closed] = await Promise.all([
      ctx.db
        .query("events")
        .withIndex("by_status_public", (q) => q.eq("status", "live").eq("publicPageVisible", true))
        .take(300),
      ctx.db
        .query("events")
        .withIndex("by_status_public", (q) => q.eq("status", "closed").eq("publicPageVisible", true))
        .take(300),
    ]);
    const events = [...live, ...closed];

    const voteSums = await votesByNominee.sumBatch(
      ctx,
      events.map((e) => ({ namespace: e._id, bounds: undefined })),
    );

    const ticketTypeLists = await Promise.all(
      events
        .filter((e) => e.ticketingEnabled)
        .map((e) =>
          ctx.db
            .query("ticketTypes")
            .withIndex("by_event", (q) => q.eq("eventId", e._id))
            .take(50),
        ),
    );

    const institutions = new Set(
      events.map((e) => e.institution?.trim().toLowerCase()).filter((name): name is string => Boolean(name)),
    );

    return {
      events: events.length,
      votes: voteSums.reduce((sum, n) => sum + n, 0),
      ticketsSold: ticketTypeLists.flat().reduce((sum, t) => sum + t.quantitySold, 0),
      institutions: institutions.size,
    };
  },
});
