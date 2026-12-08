import type { FunctionReturnType } from "convex/server";
import type { api } from "@/convex/_generated/api";

export type EventPreview = NonNullable<FunctionReturnType<typeof api.share.eventPreview>>;

const cedis = (pesewas: number) =>
  `GH₵ ${(pesewas / 100).toLocaleString("en-GH", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const shortDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Accra" });

// What is open right now, in the order a visitor cares about
export function eventStatus(e: EventPreview): string {
  if (e.status === "closed") return "Event closed";
  const open = [
    e.votingOpen && "Voting live",
    e.ticketingEnabled && e.minTicketPricePesewas !== null && "Tickets on sale",
    e.nominationsOpen && "Nominations open",
  ].filter(Boolean);
  return open.length ? open.join(" · ") : "Coming up";
}

// Place and date line, e.g. "University of Ghana · Ends 14 Dec 2026"
export function eventWhereWhen(e: EventPreview): string {
  const where = e.institution || e.location;
  const when = e.endsAt ? `${e.status === "closed" ? "Ended" : "Ends"} ${shortDate(e.endsAt)}` : "";
  return [where, when].filter(Boolean).join(" · ");
}

// Price line for the share card, e.g. "Votes from GH₵ 1 · Tickets from GH₵ 40"
export function eventPrices(e: EventPreview): string {
  const parts = [];
  if (e.categoryCount > 0 && e.votePricePesewas > 0) parts.push(`Votes ${cedis(e.votePricePesewas)} each`);
  if (e.minTicketPricePesewas !== null) {
    parts.push(e.minTicketPricePesewas === 0 ? "Free tickets" : `Tickets from ${cedis(e.minTicketPricePesewas)}`);
  }
  return parts.join(" · ");
}

// One or two sentences for the meta description and the link preview (kept under ~160 characters)
export function eventSummary(e: EventPreview): string {
  const lead = e.description.trim() || `${eventStatus(e)} on Aims Achievers Network.`;
  const extra = [eventStatus(e), eventWhereWhen(e)].filter(Boolean).join(". ");
  const text = e.description.trim() ? `${lead} ${extra}.` : `${lead} ${eventWhereWhen(e)}`.trim();
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text;
}
