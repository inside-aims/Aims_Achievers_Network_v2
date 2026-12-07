"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Coins,
  LayoutGrid,
  Palette,
  ScanLine,
  Send,
  Ticket,
} from "lucide-react";
import { Safari } from "@/components/ui/safari";
import StartEventButton from "@/components/shared/start-event-button";
import { cn } from "@/lib/utils";
import { EASE_OUT, Reveal } from "@/components/shared/reveal";
import { Container, Section, SectionHeader } from "@/components/shared/section";

const tracks = {
  awards: {
    label: "Awards & voting",
    screen: "dashboard-awards",
    alt: "Organizer dashboard for an awards night: votes cast, revenue, a weekly votes chart and a live category leaderboard",
    features: [
      {
        icon: LayoutGrid,
        title: "Categories and pricing",
        body: "Set the categories, the price per vote, and bundles if you want them.",
      },
      {
        icon: BadgeCheck,
        title: "You approve every nominee",
        body: "The public nominates. Nothing goes live until you approve it, and nominees get their code by SMS.",
      },
      {
        icon: Coins,
        title: "Every vote is paid and counted",
        body: "Fans pay by MoMo or card on the web, or by USSD. Votes only count once the payment clears.",
      },
      {
        icon: CalendarClock,
        title: "Voting closes on schedule",
        body: "Set the closing time once. Then open ticket sales for the ceremony from the same event.",
      },
    ],
  },
  tickets: {
    label: "Tickets only",
    screen: "dashboard-tickets",
    alt: "Organizer dashboard for ticket sales: tickets sold, revenue, gate check-ins, a sales chart and ticket types",
    features: [
      {
        icon: Ticket,
        title: "Any ticket type",
        body: "Regular, VIP, tables. Each with its own price, quantity and sales window.",
      },
      {
        icon: Palette,
        title: "Tickets that match the event",
        body: "Pick a ticket theme so guests get something that looks like your night, not a receipt.",
      },
      {
        icon: Send,
        title: "Delivered by email",
        body: "Buyers pay online and get a QR ticket straight away. Lost it? They can look it up.",
      },
      {
        icon: ScanLine,
        title: "Scan at the gate",
        body: "Gate staff scan with an access code. No app to install, and each ticket works once.",
      },
    ],
  },
} as const;

type Track = keyof typeof tracks;

export default function OrganizerTabs() {
  const [tab, setTab] = useState<Track>("awards");
  const track = tracks[tab];

  return (
    <Section id="organizers">
      <Container>
        <SectionHeader
          align="center"
          eyebrow="For organizers"
          title="Run the whole night from one dashboard."
        >
          <div
            role="tablist"
            aria-label="Event type"
            className="inline-flex rounded-full border border-border bg-card p-1.5"
          >
            {(Object.keys(tracks) as Track[]).map((key) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="organizer-panel"
                  onClick={() => setTab(key)}
                  className={cn(
                    "relative min-h-11 rounded-full px-[22px] text-[15px] transition-colors",
                    active
                      ? "font-bold text-primary-foreground dark:text-ink"
                      : "font-semibold text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="organizer-tab"
                      className="absolute inset-0 rounded-full bg-primary dark:bg-secondary"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span className="relative">{tracks[key].label}</span>
                </button>
              );
            })}
          </div>
        </SectionHeader>

        {/* Desktop frame with the organizer dashboard for the selected track; images live in public/screens */}
        <Reveal className="relative mx-auto mt-12 max-w-[1040px]">
          <div
            aria-hidden="true"
            className="absolute inset-x-[8%] -bottom-6 top-[12%] rounded-[40px] bg-navy"
          />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              role="img"
              aria-label={track.alt}
              initial={{ opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="relative drop-shadow-2xl"
            >
              <div className="dark:hidden">
                <Safari
                  url="aimsachievers.network/dashboard"
                  mode="simple"
                  imageSrc={`/screens/${track.screen}-light.jpg`}
                />
              </div>
              <div className="hidden dark:block">
                <Safari
                  url="aimsachievers.network/dashboard"
                  mode="simple"
                  imageSrc={`/screens/${track.screen}-dark.jpg`}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            id="organizer-panel"
            role="tabpanel"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="mt-16 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            {track.features.map((f) => (
              <div key={f.title}>
                <f.icon
                  className="size-6 text-primary dark:text-secondary"
                  strokeWidth={1.8}
                />
                <h3 className="mt-4 text-title">{f.title}</h3>
                <p className="mt-2 text-body text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Cost and payouts: the first thing an organizer asks */}
        <Reveal className="mt-16 grid grid-cols-1 items-center gap-8 rounded-[28px] bg-card p-8 md:p-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h3 className="text-display-sm">
              No setup cost. No monthly plan.
            </h3>
            <p className="mt-3 max-w-[520px] text-body text-muted-foreground">
              A platform fee comes off what you collect, and the rest goes to
              your Mobile Money or bank account. Tell us about your event and
              we&apos;ll set it up with you.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <StartEventButton
              size="lg"
              className="h-auto rounded-full bg-primary px-6 py-4 text-base font-bold text-primary-foreground hover:bg-primary/90"
            >
              Start your event
            </StartEventButton>
            <Link
              href="/how-it-works"
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-border px-6 py-4 font-semibold transition-colors hover:bg-accent"
            >
              How it works
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
