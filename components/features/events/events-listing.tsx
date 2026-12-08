"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useEvents } from "@/hooks/use-events";
import { Reveal } from "@/components/shared/reveal";
import { Container, Section, SectionHeader } from "@/components/shared/section";
import StartEventButton from "@/components/shared/start-event-button";
import {
  EventFilterPills,
  EventTile,
  EventTileSkeleton,
  FilterEmpty,
  NoEvents,
  eventFilters,
  matchesFilter,
  toTile,
  type EventFilter,
  type EventTileData,
} from "@/components/features/events/event-tile";

const isFilter = (v: string | null): v is EventFilter => eventFilters.some((f) => f.key === v);

function Grid({ events, offset = 0 }: { events: EventTileData[]; offset?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((e, i) => (
        <Reveal key={e.eventId} delay={Math.min(i + offset, 5) * 0.05}>
          <EventTile event={e} />
        </Reveal>
      ))}
    </div>
  );
}

function GroupHeading({ title, count }: { title: string; count: number }) {
  return (
    <div className="mb-5 flex items-baseline gap-3">
      <h2 className="text-title">{title}</h2>
      <span className="text-sm tabular-nums text-muted-foreground">{count}</span>
      <span aria-hidden className="h-px flex-1 self-center bg-border" />
    </div>
  );
}

const EventsListing = () => {
  const params = useSearchParams();
  const initial = params.get("show");
  const [filter, setFilterState] = useState<EventFilter>(isFilter(initial) ? initial : "all");
  // Follow the nav's "Vote" / "Buy tickets" links when they are clicked while already on this page
  const [lastParam, setLastParam] = useState(initial);
  if (lastParam !== initial) {
    setLastParam(initial);
    setFilterState(isFilter(initial) ? initial : "all");
  }
  const [query, setQuery] = useState("");
  const { events, loading } = useEvents();

  // Keep the filter in the URL so a filtered list can be shared or bookmarked
  const setFilter = (f: EventFilter) => {
    setFilterState(f);
    const url = new URL(window.location.href);
    if (f === "all") url.searchParams.delete("show");
    else url.searchParams.set("show", f);
    window.history.replaceState(null, "", url);
  };

  const tiles = useMemo(() => events.map(toTile), [events]);

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tiles;
    return tiles.filter((e) => [e.title, e.institution, e.location].some((v) => v?.toLowerCase().includes(q)));
  }, [tiles, query]);

  const counts = useMemo(
    () => Object.fromEntries(eventFilters.map((f) => [f.key, searched.filter((e) => matchesFilter(e, f.key)).length])),
    [searched],
  ) as Record<EventFilter, number>;

  const shown = searched.filter((e) => matchesFilter(e, filter));
  const open = shown.filter((e) => e.kind !== "closed");
  const past = shown.filter((e) => e.kind === "closed");
  const reset = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <>
      <Section spacing="compact" className="pb-10 md:pb-12">
        <Container>
          <SectionHeader
            as="h1"
            eyebrow="Events"
            title="Find your event"
            lead="Vote for a nominee, buy a ticket or put someone forward. Pick an event to see its categories, nominees and tickets."
          />

          {/* Search and filters */}
          <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-sm">
              <span className="sr-only">Search events</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by event, school or place"
                className="h-12 w-full rounded-full border border-border bg-background pl-11 pr-11 text-[15px] outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/40 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <EventFilterPills
              value={filter}
              onChange={setFilter}
              counts={loading ? undefined : counts}
              className="-mx-1 flex-nowrap overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0"
            />
          </div>
        </Container>
      </Section>

      <Section tone="card" spacing="none" className="min-h-[50vh] py-12 md:py-16">
        <Container aria-live="polite">
          {loading && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <EventTileSkeleton key={i} />
              ))}
            </div>
          )}

          {!loading && tiles.length === 0 && <NoEvents />}

          {!loading && tiles.length > 0 && shown.length === 0 && (
            <div className="grid">
              <FilterEmpty filter={filter} query={query.trim()} onReset={reset} />
            </div>
          )}

          {/* "All" splits open and past events; a single filter is one list */}
          {!loading && shown.length > 0 && filter === "all" && (
            <div className="flex flex-col gap-14">
              {open.length > 0 && (
                <div>
                  <GroupHeading title="Open now" count={open.length} />
                  <Grid events={open} />
                </div>
              )}
              {past.length > 0 && (
                <div>
                  <GroupHeading title="Past events" count={past.length} />
                  <Grid events={past} />
                </div>
              )}
            </div>
          )}
          {!loading && shown.length > 0 && filter !== "all" && <Grid events={shown} />}
        </Container>
      </Section>

      {/* For organizers who land here looking for a way to list their own night */}
      <Section spacing="compact">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-ink px-7 py-9 text-ink-foreground md:flex-row md:items-center md:px-12">
            <div>
              <h2 className="text-display-sm text-balance">Running an awards night?</h2>
              <p className="mt-2 max-w-xl text-white/75">
                Set up categories, paid voting, USSD and QR tickets in one place, and get paid out to Mobile Money or bank.
              </p>
            </div>
            <StartEventButton
              size="lg"
              className="h-auto min-h-11 shrink-0 rounded-full bg-secondary px-6 py-3 font-bold text-ink hover:bg-secondary/90"
            >
              Start your event
            </StartEventButton>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default EventsListing;
