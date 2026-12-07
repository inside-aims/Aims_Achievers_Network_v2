"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Sparkles,
  Ticket,
  UserPlus,
  Vote,
} from "lucide-react";
import { useEvents } from "@/hooks/use-events";
import StartEventButton from "@/components/shared/start-event-button";
import { getDaysLeft, cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";
import { Container, Section, SectionHeader } from "@/components/shared/section";

type Filter = "all" | "vote" | "tickets" | "nominate";

const filters: { key: Filter; label: string; dot?: string }[] = [
  { key: "all", label: "All" },
  { key: "vote", label: "Voting live", dot: "bg-vote" },
  { key: "tickets", label: "Tickets", dot: "bg-ticket" },
  { key: "nominate", label: "Nominations", dot: "bg-org" },
];

const kinds = {
  vote: {
    status: "Voting live",
    pill: "bg-vote-soft text-vote-strong",
    dot: "bg-vote",
    cta: "Vote",
  },
  tickets: {
    status: "Tickets on sale",
    pill: "bg-ticket-soft text-ticket-strong",
    dot: "bg-ticket",
    cta: "Get tickets",
  },
  nominate: {
    status: "Nominations open",
    pill: "bg-org-soft text-org-strong",
    dot: "bg-org",
    cta: "Nominate",
  },
  closed: {
    status: "Closed",
    pill: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
    cta: "View results",
  },
} as const;

type Kind = keyof typeof kinds;

function metaFor(kind: Kind, endDate: string) {
  if (kind === "closed" || !endDate) return null;
  const days = getDaysLeft(endDate);
  if (days <= 0) return "Ends today";
  return `Ends in ${days}d`;
}

function EventCardSkeleton() {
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
  vote: {
    icon: Vote,
    chip: "bg-vote-soft text-vote-strong",
    title: "No voting open right now",
  },
  tickets: {
    icon: Ticket,
    chip: "bg-ticket-soft text-ticket-strong",
    title: "No tickets on sale right now",
  },
  nominate: {
    icon: UserPlus,
    chip: "bg-org-soft text-org-strong",
    title: "No nominations open right now",
  },
} as const;

// Shown when the selected filter has nothing but other events exist
function FilterEmpty({
  filter,
  onReset,
}: {
  filter: Exclude<Filter, "all">;
  onReset: () => void;
}) {
  const f = filterEmpty[filter];
  return (
    <div className="col-span-full flex flex-col items-center rounded-[22px] border border-dashed border-border bg-background px-6 py-14 text-center">
      <span
        className={cn("grid size-14 place-items-center rounded-full", f.chip)}
      >
        <f.icon className="size-6" />
      </span>
      <h3 className="mt-5 font-display text-2xl">{f.title}</h3>
      <p className="mt-2 max-w-sm text-muted-foreground">
        Check back soon, or see everything that&apos;s on.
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
function NoEvents() {
  return (
    <div className="relative col-span-full overflow-hidden rounded-[28px] border border-border bg-background">
      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-5 p-5 opacity-40 blur-[2px] sm:grid-cols-2 lg:grid-cols-3"
      >
        {["bg-navy", "bg-secondary", "bg-org-soft"].map((bg, i) => (
          <div
            key={bg}
            className={cn(
              "overflow-hidden rounded-[22px] border border-border",
              i > 0 && "hidden sm:block",
              i > 1 && "sm:hidden lg:block",
            )}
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
        <h3 className="mt-5 text-display-sm">
          The next big night is being planned
        </h3>
        <p className="mt-2 max-w-md text-muted-foreground">
          No events are live at the moment. New award nights and ticketed events
          show up here as soon as they open.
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

export default function LiveEvents() {
  const { events, loading } = useEvents();
  const [filter, setFilter] = useState<Filter>("all");

  const cards = useMemo(
    () =>
      events.map((e) => {
        const kinds_: Kind[] = [];
        if (e.status === "live" && e.votingOpen) kinds_.push("vote");
        if (e.ticketingEnabled && e.status === "live") kinds_.push("tickets");
        if (e.nominationsOpen && e.status === "live") kinds_.push("nominate");
        const kind: Kind =
          kinds_[0] ?? (e.status === "closed" ? "closed" : "vote");
        return { ...e, kind, tags: kinds_ };
      }),
    [events],
  );

  const shown = (
    filter === "all" ? cards : cards.filter((c) => c.tags.includes(filter))
  ).slice(0, 3);
  // Filters and the "view all" link only make sense once there is something to list
  const hasEvents = loading || cards.length > 0;

  return (
    <Section tone="card">
      <Container>
        <SectionHeader
          eyebrow="Happening now"
          title="Live & upcoming events"
          action={
            <div
              role="tablist"
              aria-label="Filter events"
              className={cn("flex flex-wrap gap-2", !hasEvents && "hidden")}
            >
              {filters.map((f) => {
                const active = filter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(f.key)}
                    className={cn(
                      "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
                      active
                        ? "bg-ink text-ink-foreground dark:bg-secondary dark:text-ink"
                        : "border border-border bg-background hover:bg-accent",
                    )}
                  >
                    {f.dot && (
                      <span className={cn("size-2 rounded-full", f.dot)} />
                    )}
                    {f.label}
                  </button>
                );
              })}
            </div>
          }
        />

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <EventCardSkeleton key={i} />
            ))}

          {!loading &&
            shown.map((e, i) => {
              const k = kinds[e.kind];
              const meta = metaFor(e.kind, e.endDate);
              const where = [e.institution, e.location]
                .filter(Boolean)
                .join(" · ");
              return (
                <Reveal key={e.eventId} delay={i * 0.08}>
                  <Link
                    href={`/events/${e.eventId}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-border bg-background transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-2xl"
                  >
                    <div className="relative h-[200px] overflow-hidden bg-navy">
                      {e.image && (
                        <Image
                          fill
                          src={e.image}
                          alt=""
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      <span
                        className={cn(
                          "absolute left-3.5 top-3.5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold",
                          k.pill,
                        )}
                      >
                        <span
                          className={cn("size-[7px] rounded-full", k.dot)}
                        />
                        {k.status}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-2.5 p-[22px]">
                      {where && (
                        <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                          <MapPin className="size-3.5" />
                          {where}
                        </div>
                      )}
                      <h3 className="font-display text-2xl leading-tight">
                        {e.title}
                      </h3>
                      <div className="mt-auto flex items-center justify-between border-t border-border pt-3.5 text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          {meta && (
                            <>
                              <CalendarDays className="size-3.5" />
                              {meta}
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
                </Reveal>
              );
            })}

          {!loading && cards.length === 0 && <NoEvents />}
          {!loading &&
            cards.length > 0 &&
            shown.length === 0 &&
            filter !== "all" && (
              <FilterEmpty filter={filter} onReset={() => setFilter("all")} />
            )}
        </div>

        <div className={cn("mt-9 text-center", !hasEvents && "hidden")}>
          <Link
            href="/events"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-foreground px-6 py-3.5 font-bold transition-colors hover:bg-foreground hover:text-background"
          >
            View all events
          </Link>
        </div>
      </Container>
    </Section>
  );
}
