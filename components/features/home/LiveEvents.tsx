"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useEvents } from "@/hooks/use-events";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";
import { Container, Section, SectionHeader } from "@/components/shared/section";
import {
  EventFilterPills,
  EventTile,
  EventTileSkeleton,
  FilterEmpty,
  NoEvents,
  matchesFilter,
  toTile,
  type EventFilter,
} from "@/components/features/events/event-tile";

export default function LiveEvents() {
  const { events, loading } = useEvents();
  const [filter, setFilter] = useState<EventFilter>("all");

  // Open events first, so the home page leads with what people can act on today
  const cards = useMemo(
    () => events.map(toTile).sort((a, b) => Number(a.kind === "closed") - Number(b.kind === "closed")),
    [events],
  );

  const shown = cards.filter((c) => matchesFilter(c, filter)).slice(0, 3);
  // Filters and the "view all" link only make sense once there is something to list
  const hasEvents = loading || cards.length > 0;

  return (
    <Section tone="card">
      <Container>
        <SectionHeader
          eyebrow="Happening now"
          title="Live & upcoming events"
          action={
            <EventFilterPills
              value={filter}
              onChange={setFilter}
              include={["all", "vote", "tickets", "nominate"]}
              className={cn(!hasEvents && "hidden")}
            />
          }
        />

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading && Array.from({ length: 3 }).map((_, i) => <EventTileSkeleton key={i} />)}

          {!loading &&
            shown.map((e, i) => (
              <Reveal key={e.eventId} delay={i * 0.08}>
                <EventTile event={e} />
              </Reveal>
            ))}

          {!loading && cards.length === 0 && <NoEvents />}
          {!loading && cards.length > 0 && shown.length === 0 && (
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
