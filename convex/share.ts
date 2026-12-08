import { v } from "convex/values";
import { query } from "./_generated/server";

/**
 * What a shared event link shows: title, description, banner, dates, place and
 * what is open right now. Used by link previews (WhatsApp, X, LinkedIn...),
 * page metadata and the search-engine Event data.
 * Returns null for drafts and hidden events so they never leak into a preview.
 */
export const eventPreview = query({
  args: { slug: v.string(), categoryCode: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const event = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();

    if (!event || !event.publicPageVisible) return null;
    if (event.status !== "live" && event.status !== "closed") return null;

    const categories = await ctx.db
      .query("categories")
      .withIndex("by_event", (q) => q.eq("eventId", event._id))
      .take(100);

    let minTicketPricePesewas: number | undefined;
    if (event.ticketingEnabled) {
      const ticketTypes = await ctx.db
        .query("ticketTypes")
        .withIndex("by_event", (q) => q.eq("eventId", event._id))
        .take(20);
      const prices = ticketTypes.filter((t) => t.isActive).map((t) => t.pricePesewas);
      if (prices.length > 0) minTicketPricePesewas = Math.min(...prices);
    }

    const category = args.categoryCode
      ? categories.find((c) => c.categoryCode === args.categoryCode)
      : undefined;

    return {
      slug: event.slug,
      title: event.title,
      description: event.description ?? "",
      image: event.bannerUrl ?? "",
      status: event.status,
      votingOpen: event.votingOpen,
      nominationsOpen: event.nominationsOpen,
      ticketingEnabled: event.ticketingEnabled ?? false,
      startsAt: event.votingStartsAt ?? null,
      endsAt: event.votingEndsAt ?? null,
      location: event.location ?? "",
      institution: event.institution ?? "",
      categoryCount: categories.length,
      votePricePesewas: event.pricePerVotePesewas,
      minTicketPricePesewas: minTicketPricePesewas ?? null,
      categoryName: category?.name ?? null,
    };
  },
});
