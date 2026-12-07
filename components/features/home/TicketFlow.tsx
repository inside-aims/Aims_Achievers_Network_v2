import {
  AlertCircle,
  ArrowRight,
  Check,
  Mail,
  QrCode,
  Scan,
} from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { Container, Section, SectionHeader } from "@/components/shared/section";

function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="grid place-items-center text-muted-foreground/60"
    >
      <ArrowRight className="size-7 rotate-90 lg:rotate-0" />
    </span>
  );
}

// Illustrative walkthrough of a ticket purchase (sample tiers and code, not live data)
export default function TicketFlow() {
  return (
    <Section>
      <Container>
        <SectionHeader
          align="center"
          eyebrow="How tickets work"
          title="Buy the ticket, get the QR, walk in."
        />

        <div className="mt-12 grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)_40px_minmax(0,1fr)]">
          <Reveal className="flex h-full flex-col gap-3.5 rounded-3xl border border-border bg-card p-[26px]">
            <span className="font-code text-xs text-muted-foreground">
              01 · BUY
            </span>
            <div className="flex items-center justify-between rounded-[14px] border-2 border-primary bg-background p-3.5 dark:border-secondary">
              <span>
                <b className="block">VIP</b>
                <span className="text-[13px] text-muted-foreground">
                  Front rows · drinks
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between rounded-[14px] border border-border bg-background p-3.5">
              <span>
                <b className="block">Regular</b>
                <span className="text-[13px] text-muted-foreground">
                  General admission
                </span>
              </span>
            </div>
            <span className="rounded-full bg-secondary p-3 text-center font-bold text-ink">
              Pay &amp; get ticket
            </span>
          </Reveal>

          <Arrow />

          <Reveal
            delay={0.12}
            className="flex h-full flex-col items-center gap-3.5 rounded-3xl bg-navy p-[26px] text-center text-navy-foreground"
          >
            <span className="self-start font-code text-xs text-white/70">
              02 · RECEIVE
            </span>
            <span className="flex items-center gap-2 text-sm text-white/85">
              <Mail className="size-4" />
              Sent to your email
            </span>
            <span className="grid size-[150px] place-items-center rounded-[18px] bg-white">
              <QrCode className="size-[116px] text-ink" strokeWidth={1.5} />
            </span>
            <span className="font-code text-sm tracking-[0.08em]">
              TKT-8F3A-21C9
            </span>
          </Reveal>

          <Arrow />

          <Reveal
            delay={0.24}
            className="flex h-full flex-col gap-3.5 rounded-3xl bg-ink p-[26px] text-white"
          >
            <span className="font-code text-xs text-white/70">
              03 · SCAN AT THE GATE
            </span>
            <div className="relative grid h-[130px] place-items-center overflow-hidden rounded-2xl bg-navy">
              <Scan className="size-20 text-white/80" strokeWidth={1.5} />
              <span className="aan-scan absolute inset-x-[12%] h-0.5 bg-secondary shadow-[0_0_12px_var(--secondary)]" />
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-vote-soft px-3.5 py-3 font-bold text-vote-strong">
              <Check className="size-[18px]" strokeWidth={2.5} />
              Valid · VIP · Ama O.
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-ticket/15 px-3.5 py-3 text-sm font-semibold text-ticket">
              <AlertCircle className="size-[18px]" />
              Already used · 7:42 PM
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
