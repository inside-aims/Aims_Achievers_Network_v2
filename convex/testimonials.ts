import { query } from "./_generated/server";

/** Published testimonials for the home page, in their chosen order. */
export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("testimonials")
      .withIndex("by_published_order", (q) => q.eq("isPublished", true))
      .take(12);

    return rows.map((t) => ({
      id: t._id as string,
      quote: t.quote,
      name: t.name,
      role: t.role,
      eventName: t.eventName ?? "",
    }));
  },
});
