"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Activity, BadgeCheck, Check, Smartphone, UserCheck } from "lucide-react";
import { Container, Section } from "@/components/shared/section";
import StartEventButton from "@/components/shared/start-event-button";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

type Audience = "organizer" | "fan";

const STEPS: Record<Audience, { title: string; lead: string; steps: { title: string; body: string }[] }> = {
  organizer: {
    title: "For organizers",
    lead: "Set it up once. Payments, USSD voting and the gate are handled for you.",
    steps: [
      { title: "Create your event", body: "Add your awards, set the price per vote and upload a banner. It takes an afternoon." },
      { title: "Take nominations", body: "Share one link. People put names forward, and you approve who goes up for voting." },
      { title: "Open voting", body: `Fans vote on the web with Mobile Money or card, or dial ${site.ussd} on any phone.` },
      { title: "Sell tickets", body: "QR tickets arrive by email. Your team scans them at the gate with a phone." },
      { title: "Get paid", body: "Watch votes, tickets and money come in live, then cash out to Mobile Money or a bank account." },
    ],
  },
  fan: {
    title: "For fans and guests",
    lead: "No account needed. Most people are done in about a minute.",
    steps: [
      { title: "Find the event", body: "Search by event name, campus or city on the events page." },
      { title: "Pick a nominee", body: "Open an award and read about who is up for it." },
      { title: "Vote", body: `Choose how many votes and pay with Mobile Money or card. No data? Dial ${site.ussd} and enter the nominee's code.` },
      { title: "Show your ticket", body: "Your QR code is in your email, and under Find my ticket if you lose it." },
    ],
  },
};

const PROMISES = [
  { icon: BadgeCheck, tint: "bg-vote-soft text-vote-strong", title: "Every vote is paid for", body: "A vote only counts once its payment is confirmed, so nobody can pad the numbers." },
  { icon: Smartphone, tint: "bg-ticket-soft text-ticket-strong", title: "Works on any phone", body: `Smartphones vote on the web, basic phones dial ${site.ussd}. Both go into the same count.` },
  { icon: Activity, tint: "bg-org-soft text-org-strong", title: "You see it live", body: "Votes, tickets and money update as they come in. Nothing is held back for a reveal." },
  { icon: UserCheck, tint: "bg-accent text-primary dark:text-secondary", title: "Organizers check nominees", body: "Nobody goes up for voting until the organizer has approved them." },
];

// One vote, from payment to the leaderboard
const TRAIL = [
  { label: "Payment confirmed", detail: "GH₵ 20.00 by Mobile Money" },
  { label: "20 votes added", detail: "Best Innovator · nominee code BIN-04" },
  { label: "Leaderboard updated", detail: "Everyone sees the new total" },
];

export default function HowItWorksPage() {
  const [who, setWho] = useState<Audience>("organizer");
  const active = STEPS[who];

  return (
    <>
      {/* Header with the organizer / fan switch */}
      <Section tone="card" spacing="none" className="pb-12 pt-14 text-center md:pb-14 md:pt-20">
        <Container>
          <h1 className="text-display-lg">How it works</h1>
          <p className="mx-auto mt-3 max-w-xl text-lead text-muted-foreground">Pick who you are and we&apos;ll walk you through it.</p>
          <div role="tablist" aria-label="Show steps for" className="mt-8 inline-flex rounded-full border border-border bg-background p-1.5">
            {(
              [
                ["organizer", "I'm organizing"],
                ["fan", "I'm voting or going"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={who === key}
                aria-controls="hiw-steps"
                onClick={() => setWho(key)}
                className={cn(
                  "min-h-11 rounded-full px-4 text-sm font-extrabold transition-colors sm:px-6 sm:text-[15px]",
                  who === key ? "bg-primary text-primary-foreground dark:bg-secondary dark:text-ink" : "text-foreground hover:bg-accent",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </Container>
      </Section>

      {/* Steps as a numbered timeline */}
      <Section>
        <Container>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={who}
              id="hiw-steps"
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16"
            >
              <div>
                <h2 className="text-display text-balance">{active.title}</h2>
                <p className="mt-3 text-lead text-muted-foreground">{active.lead}</p>
              </div>
              <ol>
                {active.steps.map((s, i) => (
                  <li key={s.title} className="grid grid-cols-[52px_minmax(0,1fr)] gap-4 border-b border-border py-6 first:pt-0 last:border-b-0 md:grid-cols-[64px_minmax(0,1fr)] md:py-7">
                    <span className="font-display text-[32px] leading-none text-ticket-strong md:text-[38px] dark:text-secondary">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block text-title">{s.title}</span>
                      <span className="mt-1.5 block text-[15px] leading-relaxed text-muted-foreground md:text-base">{s.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </motion.div>
          </AnimatePresence>

          <p className="mt-10 text-center text-[15px] text-muted-foreground lg:text-left lg:pl-[calc(340px+4rem)]">
            {who === "organizer" ? (
              <>
                Voting or buying a ticket instead?{" "}
                <button type="button" onClick={() => setWho("fan")} className="font-bold text-primary underline-offset-4 hover:underline dark:text-secondary">
                  See the fan steps
                </button>
              </>
            ) : (
              <>
                Ready?{" "}
                <Link href="/events" className="font-bold text-primary underline-offset-4 hover:underline dark:text-secondary">
                  See live events
                </Link>
              </>
            )}
          </p>
        </Container>
      </Section>

      {/* Why people trust the count */}
      <Section tone="card">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 className="text-display text-balance">Why people trust the count</h2>
            <p className="mt-3 text-lead text-muted-foreground">Every vote can be traced back to a payment.</p>

            <div className="mt-8 rounded-[24px] bg-navy p-6 text-navy-foreground md:p-7">
              <p className="font-code text-[11px] uppercase tracking-[0.14em] text-secondary">One vote, start to finish</p>
              <ol className="mt-5">
                {TRAIL.map((t, i) => (
                  <li key={t.label} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < TRAIL.length - 1 && <span aria-hidden className="absolute left-[15px] top-9 bottom-1 w-px bg-white/20" />}
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-ink">
                      <Check className="size-4" strokeWidth={3} />
                    </span>
                    <span>
                      <span className="block font-extrabold">{t.label}</span>
                      <span className="mt-0.5 block text-sm text-white/70">{t.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <ul className="grid gap-3.5 self-start sm:grid-cols-2">
            {PROMISES.map((p) => (
              <li key={p.title} className="flex gap-4 rounded-[24px] border border-border bg-background p-5 sm:block sm:p-6 md:p-7">
                <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", p.tint)}>
                  <p.icon className="size-6" />
                </span>
                <span className="block">
                  <span className="block text-title sm:mt-5">{p.title}</span>
                  <span className="mt-1.5 block text-[15px] leading-relaxed text-muted-foreground sm:mt-2">{p.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Call to start */}
      <Section spacing="compact">
        <Container>
          <div className="flex flex-col gap-6 rounded-[28px] bg-ink p-8 text-ink-foreground md:flex-row md:items-center md:justify-between md:p-10">
            <div>
              <p className="font-display text-[30px] font-light leading-tight md:text-[36px]">Ready to run your awards?</p>
              <p className="mt-2 text-white/75">Tell us about your event and we&apos;ll set it up with you.</p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <StartEventButton className="h-auto min-h-12 rounded-full bg-secondary px-7 font-extrabold text-ink hover:bg-secondary/90">
                Start your event
              </StartEventButton>
              <Link
                href="/events"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 px-7 font-bold transition-colors hover:bg-white/10"
              >
                See live events
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
