"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowLeft, CalendarDays, Check, Phone, Search, Share2, Ticket, UserPlus, Vote, X } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useEvent } from "@/hooks/use-event";
import { cn, getDaysLeft } from "@/lib/utils";
import { site } from "@/lib/site";
import { Container, Section, SectionHeader } from "@/components/shared/section";
import { Reveal } from "@/components/shared/reveal";
import { CategoryCardSkeleton, CategoryFaceCard, CategoryRow } from "@/components/features/events/category-card";
import { hasEventDetails } from "@/components/features/events/event-details-section";
import EventInfoAccordion from "@/components/features/events/event-info-accordion";
import TicketStubs from "@/components/features/tickets/ticket-stubs";
import TicketPurchaseModal, { PAYMENT_OUTAGE_ACTIVE } from "@/components/features/tickets/ticket-purchase-modal";
import type { TicketType } from "@/components/features/tickets";

const cedis = (pesewas: number) =>
  `GH₵ ${(pesewas / 100).toLocaleString("en-GH", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const shortDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Africa/Accra" });

// Large round buttons used for the main actions under the banner
const primaryBtn =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground transition-colors hover:bg-primary/90 dark:bg-secondary dark:text-ink dark:hover:bg-secondary/90";
const secondaryBtn =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-background px-6 font-bold transition-colors hover:bg-accent";

function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  // Phones open the native share sheet (WhatsApp, etc.); desktops copy the link
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // The person closed the share sheet
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={share}
      aria-label={copied ? "Link copied" : "Share this event"}
      title={copied ? "Link copied" : "Share"}
      className="grid size-12 shrink-0 place-items-center rounded-full border border-border bg-background transition-colors hover:bg-accent"
    >
      {copied ? <Check className="size-[17px]" /> : <Share2 className="size-[17px]" />}
    </button>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-eyebrow text-[11px] text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-semibold">{value}</dd>
    </div>
  );
}

function PageSkeleton() {
  return (
    <>
      <div className="h-[300px] animate-pulse bg-muted md:h-[400px]" />
      <Container className="flex gap-6 border-b border-border py-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-10 w-32 animate-pulse rounded bg-muted" />
        ))}
      </Container>
      <Section tone="card">
        <Container>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CategoryCardSkeleton key={i} />
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}

const EventCategories = ({ eventId }: { eventId: string }) => {
  const { event, loading } = useEvent(eventId);
  const ticketInfo = useQuery(api.tickets.getEventTicketInfoBySlug, { slug: eventId });
  const [query, setQuery] = useState("");
  const [selectedTicketType, setSelectedTicketType] = useState<TicketType | null>(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const categories = useMemo(() => {
    if (!event) return [];
    const q = query.trim().toLowerCase();
    const all = event.categories.map((c, index) => ({ ...c, index }));
    return q ? all.filter((c) => c.name.toLowerCase().includes(q)) : all;
  }, [event, query]);

  if (loading) return <PageSkeleton />;

  if (!event) {
    return (
      <Section className="min-h-[60vh]">
        <Container className="flex flex-col items-center text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-ink">
            <CalendarDays className="size-6" />
          </span>
          <h1 className="mt-6 text-display-sm">We couldn&apos;t find this event</h1>
          <p className="mt-3 max-w-md text-muted-foreground">
            The link may be mistyped, or the organizer has taken the event down. Browse what&apos;s on instead.
          </p>
          <Link href="/events" className={cn(primaryBtn, "mt-8")}>
            See all events
          </Link>
        </Container>
      </Section>
    );
  }

  const live = event.status === "live";
  const closed = event.status === "closed";
  const hasCategories = event.categories.length > 0;
  const votingLive = live && event.votingOpen && hasCategories;
  const nominationsLive = live && event.nominationsOpen && hasCategories;
  const daysLeft = event.endDate ? getDaysLeft(event.endDate) : null;
  const where = [event.institution, event.location].filter(Boolean).join(" · ");
  const showDetails = hasEventDetails(event.details);
  const votePrice = event.pricePerVotePesewas > 0 ? cedis(event.pricePerVotePesewas) : "";

  // Ticket sales stay open through the event day itself
  const ticketsEnded = ticketInfo ? new Date(`${ticketInfo.eventDate}T23:59:59`).getTime() < new Date().getTime() : true;
  const ticketsLive = Boolean(ticketInfo) && !ticketsEnded && !closed;

  const status = [
    votingLive && { label: "Voting live", pill: "bg-vote-soft text-vote-strong", dot: "bg-vote" },
    ticketsLive && { label: "Tickets on sale", pill: "bg-ticket-soft text-ticket-strong", dot: "bg-ticket" },
    nominationsLive && { label: "Nominations open", pill: "bg-org-soft text-org-strong", dot: "bg-org" },
    closed && { label: "Event closed", pill: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" },
  ].filter(Boolean) as { label: string; pill: string; dot: string }[];

  const votingFact =
    event.votingEndsAt && hasCategories
      ? votingLive && daysLeft !== null
        ? `${shortDate(event.votingEndsAt)} · ${daysLeft > 0 ? `${daysLeft} day${daysLeft === 1 ? "" : "s"} left` : "last day"}`
        : shortDate(event.votingEndsAt)
      : null;
  const facts = [
    where && { label: "Where", value: where },
    votingFact && { label: votingLive ? "Voting ends" : "Voting ended", value: votingFact },
    event.eventDate && ticketInfo && { label: "Event day", value: `${shortDate(event.eventDate)}${ticketInfo.eventTime ? ` · ${ticketInfo.eventTime}` : ""}` },
    hasCategories && votePrice && { label: "Per vote", value: votePrice },
  ].filter(Boolean) as { label: string; value: string }[];

  const goToTickets = () => {
    // While the payment outage flag is on, open the modal straight away (it shows the notice)
    if (PAYMENT_OUTAGE_ACTIVE && ticketInfo) {
      setSelectedTicketType(ticketInfo.ticketTypes[0] ?? null);
      setTicketModalOpen(true);
      return;
    }
    document.getElementById("tickets")?.scrollIntoView({ behavior: "smooth" });
  };

  // Sections below the header alternate background so each reads as its own block
  const sections = [hasCategories && "categories", ticketInfo && "tickets", showDetails && "details"].filter(Boolean) as string[];
  const toneFor = (key: string) => (sections.indexOf(key) % 2 === 0 ? "card" : "background") as "card" | "background";

  return (
    <>
      {/* Full-bleed banner with the title on it */}
      <section className="relative isolate flex h-[300px] flex-col overflow-hidden bg-navy font-body text-white md:h-[360px] lg:h-[400px]">
        {event.image && !imgFailed && (
          <Image
            fill
            priority
            src={event.image}
            alt=""
            sizes="100vw"
            onError={() => setImgFailed(true)}
            className={cn("-z-10 object-cover", closed && "grayscale-[35%]")}
          />
        )}
        {/* Dark fade at the bottom so the title stays readable on any photo */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[75%] bg-gradient-to-t from-[#081122]/95 via-[#081122]/60 to-transparent" />

        <Container className="flex h-full flex-col justify-between pb-7 pt-5 md:pb-9 md:pt-6">
          <Link
            href="/events"
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-white/15 px-4 text-sm font-semibold backdrop-blur transition-colors hover:bg-white/25"
          >
            <ArrowLeft className="size-4" />
            All events
          </Link>

          <Reveal className="max-w-[860px]">
            {status.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {status.map((s) => (
                  <span key={s.label} className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold", s.pill)}>
                    <span className={cn("size-[7px] rounded-full", s.dot, !closed && "animate-pulse")} />
                    {s.label}
                  </span>
                ))}
              </div>
            )}
            <h1 className="mt-3 text-display-lg text-balance">{event.title}</h1>
            {event.description && (
              <p className="mt-3 line-clamp-2 max-w-[620px] text-lead text-white/85">{event.description}</p>
            )}
          </Reveal>
        </Container>
      </section>

      {/* Facts and actions bar */}
      <div className="border-b border-border bg-background font-body">
        <Container className="flex flex-col gap-6 py-6 lg:flex-row lg:items-center lg:justify-between">
          {facts.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-[15px] sm:flex sm:flex-wrap sm:gap-x-9">
              {facts.map((f) => (
                <Fact key={f.label} {...f} />
              ))}
            </dl>
          )}
          <div className="flex flex-wrap gap-2.5 lg:shrink-0">
            {votingLive && (
              <a href="#categories" className={cn(primaryBtn, "flex-1 sm:flex-none")}>
                <Vote className="size-4" />
                Vote now
              </a>
            )}
            {ticketsLive && (
              <button type="button" onClick={goToTickets} className={cn(votingLive ? secondaryBtn : primaryBtn, "flex-1 sm:flex-none")}>
                <Ticket className="size-4" />
                Get tickets
              </button>
            )}
            {nominationsLive && (
              <Link
                href={`/nominations?event=${encodeURIComponent(event.eventId)}`}
                className={cn(votingLive || ticketsLive ? secondaryBtn : primaryBtn, "flex-1 sm:flex-none")}
              >
                <UserPlus className="size-4" />
                Nominate
              </Link>
            )}
            {!votingLive && !ticketsLive && !nominationsLive && hasCategories && (
              <a href="#categories" className={cn(primaryBtn, "flex-1 sm:flex-none")}>
                See the categories
              </a>
            )}
            <ShareButton title={event.title} />
          </div>
        </Container>
      </div>

      {/* Categories: face cards on wider screens, a compact list on phones */}
      {hasCategories && (
        <Section id="categories" tone={toneFor("categories")} spacing="none" className="pb-20 pt-10 md:pb-24 md:pt-12">
          <Container>
            <SectionHeader
              eyebrow={votingLive ? "Vote" : "Categories"}
              title={votingLive ? "Who gets your vote?" : `${event.categories.length} ${event.categories.length === 1 ? "category" : "categories"}`}
              lead={
                votingLive ? (
                  <>
                    Each card shows who is up for that award. Open one to read about them and vote with Mobile Money or card
                    {votePrice && <>, {votePrice} per vote</>}.
                  </>
                ) : closed ? (
                  "Voting has closed. Open a category to see its nominees."
                ) : (
                  "Open a category to see its nominees."
                )
              }
              action={
                event.categories.length > 6 && (
                  <label className="relative block w-full md:w-72">
                    <span className="sr-only">Search categories</span>
                    <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search categories"
                      className="h-12 w-full rounded-full border border-border bg-background pl-11 pr-11 text-[15px] outline-none placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/40 [&::-webkit-search-cancel-button]:hidden"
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
                )
              }
            />

            {votingLive && (
              <div className="mt-8 flex items-start gap-3 rounded-2xl border border-border bg-background p-4 md:mt-6 md:inline-flex md:items-center md:rounded-full md:px-5 md:py-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground md:mt-0" />
                <p className="text-sm text-muted-foreground">
                  <b className="font-semibold text-foreground">On a basic phone?</b> Dial{" "}
                  <b className="whitespace-nowrap font-semibold text-foreground">{site.ussd}</b>{" "}
                  and enter the nominee&apos;s code.
                </p>
              </div>
            )}

            <div aria-live="polite">
              {/* Wider screens */}
              <div className="mt-10 hidden grid-cols-2 gap-5 md:grid lg:grid-cols-3">
                {categories.map((c) => (
                  <Reveal key={c.id} delay={Math.min(c.index, 5) * 0.05}>
                    <CategoryFaceCard
                      {...c}
                      eventId={event.eventId}
                      votingOpen={votingLive}
                      votePriceLabel={votePrice}
                    />
                  </Reveal>
                ))}
              </div>

              {/* Phones */}
              <ol className="mt-6 border-t border-border md:hidden">
                {categories.map((c) => (
                  <CategoryRow key={c.id} {...c} eventId={event.eventId} votingOpen={votingLive} votePriceLabel={votePrice} />
                ))}
              </ol>

              {categories.length === 0 && (
                <div className="mt-10 rounded-[22px] border border-dashed border-border bg-background px-6 py-12 text-center">
                  <p className="text-title">No category matches &ldquo;{query.trim()}&rdquo;</p>
                  <button type="button" onClick={() => setQuery("")} className={cn(secondaryBtn, "mt-5")}>
                    Show all categories
                  </button>
                </div>
              )}
            </div>
          </Container>
        </Section>
      )}

      {/* Tickets as tear-off stubs */}
      {ticketInfo && (
        <Section id="tickets" tone={toneFor("tickets")} spacing="none" className="pb-20 pt-12 md:pb-24 md:pt-16">
          <Container>
            <SectionHeader
              align="center"
              eyebrow={[
                "Tickets",
                event.eventDate ? shortDate(event.eventDate) : null,
                ticketInfo.eventTime || null,
              ]
                .filter(Boolean)
                .join(" · ")}
              title={ticketsLive ? "Be in the room" : "Tickets"}
              lead={
                ticketsLive
                  ? `Pay with Mobile Money or card. Your QR ticket lands in your email in seconds${ticketInfo.venue ? `, and the gate at ${ticketInfo.venue} scans it from your phone` : ""}.`
                  : "Ticket sales for this event have ended."
              }
            />
            <Reveal delay={0.08} className="mt-11">
              <TicketStubs
                ticketInfo={ticketInfo}
                notchClass={toneFor("tickets") === "card" ? "bg-card" : "bg-background"}
                onSelectType={(type) => {
                  setSelectedTicketType(type);
                  setTicketModalOpen(true);
                }}
              />
            </Reveal>
          </Container>
        </Section>
      )}

      {/* Agenda, lineup, dress code and other organizer details */}
      {showDetails && (
        <Section id="details" tone={toneFor("details")} spacing="none" className="pb-20 pt-12 md:pb-24 md:pt-16">
          <Container className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
            <SectionHeader
              eyebrow="Good to know"
              title="Before you go"
              lead="Everything the organizer shared about the night, in one place."
            />
            <Reveal delay={0.08}>
              <EventInfoAccordion details={event.details} />
            </Reveal>
          </Container>
        </Section>
      )}

      {ticketInfo && (
        <TicketPurchaseModal
          open={ticketModalOpen}
          setOpen={setTicketModalOpen}
          ticketInfo={ticketInfo}
          selectedType={selectedTicketType}
        />
      )}
    </>
  );
};

export default EventCategories;
