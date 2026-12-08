"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FunctionReturnType } from "convex/server";
import { ArrowRight, CalendarDays, History, MapPin, Sparkles, Ticket, UserPlus, Vote } from "lucide-react";
import type { api } from "@/convex/_generated/api";
import StartEventButton from "@/components/shared/start-event-button";
import { cn, getDaysLeft } from "@/lib/utils";

// One shared event card for the home page and the events page, so both always look the same

export type PublicEvent = FunctionReturnType<typeof api.events.listPublicWithCategories>[number];

export type EventFilter = "all" | "vote" | "tickets" | "nominate" | "past";

export const eventFilters: { key: EventFilter; label: string; dot?: string }[] = [
  { key: "all", label: "All" },
  { key: "vote", label: "Voting live", dot: "bg-vote" },
  { key: "tickets", label: "Tickets", dot: "bg-ticket" },
  { key: "nominate", label: "Nominations", dot: "bg-org" },
  { key: "past", label: "Past", dot: "bg-muted-foreground" },
];

const kinds = {
  vote: { status: "Voting live", pill: "bg-vote-soft text-vote-strong", dot: "bg-vote", cta: "Vote" },
  tickets: { status: "Tickets on sale", pill: "bg-ticket-soft text-ticket-strong", dot: "bg-ticket", cta: "Get tickets" },
  nominate: { status: "Nominations open", pill: "bg-org-soft text-org-strong", dot: "bg-org", cta: "Nominate" },
  closed: { status: "Closed", pill: "bg-muted text-muted-foreground", dot: "bg-muted-foreground", cta: "View results" },
} as const;

type Kind = keyof typeof kinds;

export type EventTileData = PublicEvent & { kind: Kind; tags: EventFilter[] };

// Works out what an event is open for, in the order a visitor cares about
export function toTile(e: PublicEvent): EventTileData {
  const live = e.status === "live";
  const tags: EventFilter[] = [];
  if (live && e.votingOpen) tags.push("vote");
  if (live && e.ticketingEnabled) tags.push("tickets");
  if (live && e.nominationsOpen) tags.push("nominate");
  if (e.status === "closed") tags.push("past");
  const kind: Kind = (tags[0] === "past" ? "closed" : (tags[0] as Kind | undefined)) ?? (e.status === "closed" ? "closed" : "vote");
  return { ...e, kind, tags };
}

export function matchesFilter(e: EventTileData, filter: EventFilter) {
  return filter === "all" || e.tags.includes(filter);
}

function endsLabel(kind: Kind, endDate: string) {
  if (kind === "closed" || !endDate) return null;
  const days = getDaysLeft(endDate);
  if (days <= 0) return "Ends today";
  return `Ends in ${days}d`;
}

export function EventTile({ event: e }: { event: EventTileData }) {
  const k = kinds[e.kind];
  // A dead image link falls back to the plain navy panel instead of a broken-image icon
  const [imgFailed, setImgFailed] = useState(false);
  const ends = endsLabel(e.kind, e.endDate);
  const where = [e.institution, e.location].filter(Boolean).join(" · ");
  // Extra open things beyond the main badge, e.g. a voting event that also sells tickets
  const extra = e.tags.filter((t) => t !== e.kind && t !== "past") as Exclude<Kind, "closed">[];

  return (
    <Link
      href={`/events/${e.eventId}`}
      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-border bg-background transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative h-[200px] overflow-hidden bg-navy">
        {e.image && !imgFailed && (
          <Image
            fill
            src={e.image}
            alt=""
            onError={() => setImgFailed(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={cn(
              "object-cover transition-transform duration-700 group-hover:scale-105",
              e.kind === "closed" && "grayscale-[35%]",
            )}
          />
        )}
        <span className={cn("absolute left-3.5 top-3.5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold", k.pill)}>
          <span className={cn("size-[7px] rounded-full", k.dot, e.kind !== "closed" && "animate-pulse")} />
          {k.status}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-[22px]">
        {where && (
          <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{where}</span>
          </div>
        )}
        <h3 className="font-display text-2xl leading-tight text-balance">{e.title}</h3>
        {extra.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {extra.map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                <span className={cn("size-1.5 rounded-full", kinds[t].dot)} />
                {kinds[t].status}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto flex items-center justify-between border-t border-border pt-3.5 text-sm">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            {ends && (
              <>
                <CalendarDays className="size-3.5" />
                {ends}
              </>
            )}
          </span>
          <b className="flex items-center gap-1.5 text-primary dark:text-secondary">
            {k.cta}
            <ArrowRight className="size-[15px] transition-transform group-hover:translate-x-1" />
          </b>
        </div>
      </div>
    </Link>
  );
}

export function EventTileSkeleton() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-background">
      <div className="h-[200px] animate-pulse bg-muted" />
      <div className="flex flex-col gap-3 p-[22px]">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-6 w-3/4 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-4 w-full animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

const filterEmpty = {
  vote: { icon: Vote, chip: "bg-vote-soft text-vote-strong", title: "No voting open right now" },
  tickets: { icon: Ticket, chip: "bg-ticket-soft text-ticket-strong", title: "No tickets on sale right now" },
  nominate: { icon: UserPlus, chip: "bg-org-soft text-org-strong", title: "No nominations open right now" },
  past: { icon: History, chip: "bg-muted text-muted-foreground", title: "No past events yet" },
} as const;

// Shown when the filter or search has nothing but other events exist
export function FilterEmpty({ filter, query, onReset }: { filter: EventFilter; query?: string; onReset: () => void }) {
  const f = filter === "all" ? null : filterEmpty[filter];
  const Icon = f?.icon ?? Sparkles;
  const title = query ? `Nothing matches “${query}”` : (f?.title ?? "Nothing here yet");
  return (
    <div className="col-span-full flex flex-col items-center rounded-[22px] border border-dashed border-border bg-background px-6 py-14 text-center">
      <span className={cn("grid size-14 place-items-center rounded-full", f?.chip ?? "bg-secondary text-ink")}>
        <Icon className="size-6" />
      </span>
      <h3 className="mt-5 text-display-sm text-balance">{title}</h3>
      <p className="mt-2 max-w-sm text-muted-foreground">
        {query ? "Check the spelling, or try the event's school or host." : "Check back soon, or see everything that's on."}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground transition-colors hover:bg-primary/90 dark:bg-secondary dark:text-ink"
      >
        Show all events
      </button>
    </div>
  );
}

// Shown when there are no public events at all: faded sample cards behind a message
export function NoEvents() {
  return (
    <div className="relative col-span-full overflow-hidden rounded-[28px] border border-border bg-background">
      <div aria-hidden="true" className="grid grid-cols-1 gap-5 p-5 opacity-40 blur-[2px] sm:grid-cols-2 lg:grid-cols-3">
        {["bg-navy", "bg-secondary", "bg-org-soft"].map((bg, i) => (
          <div
            key={bg}
            className={cn("overflow-hidden rounded-[22px] border border-border", i > 0 && "hidden sm:block", i > 1 && "sm:hidden lg:block")}
          >
            <div className={cn("h-[140px]", bg)} />
            <div className="flex flex-col gap-3 p-5">
              <div className="h-3 w-1/3 rounded bg-muted" />
              <div className="h-5 w-3/4 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/70 px-6 text-center backdrop-blur-[1px]">
        <span className="grid size-14 place-items-center rounded-full bg-secondary text-ink">
          <Sparkles className="size-6" />
        </span>
        <h3 className="mt-5 text-display-sm">The next big night is being planned</h3>
        <p className="mt-2 max-w-md text-muted-foreground">
          No events are live at the moment. New award nights and ticketed events show up here as soon as they open.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <StartEventButton
            size="lg"
            className="h-auto min-h-11 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground hover:bg-primary/90 dark:bg-secondary dark:text-ink dark:hover:bg-secondary/90"
          >
            Host your event
          </StartEventButton>
          <Link
            href="/gallery"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-6 font-bold transition-colors hover:bg-accent"
          >
            See past events
          </Link>
        </div>
      </div>
    </div>
  );
}

// Pill filter row, used by the home section and the events page
export function EventFilterPills({
  value,
  onChange,
  counts,
  include = eventFilters.map((f) => f.key),
  className,
}: {
  value: EventFilter;
  onChange: (f: EventFilter) => void;
  counts?: Partial<Record<EventFilter, number>>;
  include?: EventFilter[];
  className?: string;
}) {
  return (
    <div role="tablist" aria-label="Filter events" className={cn("flex flex-wrap gap-2", className)}>
      {eventFilters
        .filter((f) => include.includes(f.key))
        .map((f) => {
          const active = value === f.key;
          const count = counts?.[f.key];
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(f.key)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
                active ? "bg-ink text-ink-foreground dark:bg-secondary dark:text-ink" : "border border-border bg-background hover:bg-accent",
              )}
            >
              {f.dot && <span className={cn("size-2 rounded-full", f.dot)} />}
              {f.label}
              {count !== undefined && (
                <span className={cn("tabular-nums text-xs", active ? "opacity-70" : "text-muted-foreground")}>{count}</span>
              )}
            </button>
          );
        })}
    </div>
  );
}
