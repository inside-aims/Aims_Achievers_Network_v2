import Link from "next/link";
import { Vote } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";
import { site } from "@/lib/site";
import { Container, Section, SectionHeader } from "@/components/shared/section";

const steps = [
  {
    n: "01",
    title: "Find your nominee",
    body: "Search the event, or use the code the nominee shared (like AMOW24).",
  },
  {
    n: "02",
    title: "Pick your votes",
    body: "Pay per vote, or grab a bundle if the organizer offers one.",
  },
  {
    n: "03",
    title: "Approve the payment",
    body: `Confirm on your phone with Mobile Money, or pay by card on the web. No smartphone? Dial ${site.ussd}.`,
  },
  {
    n: "04",
    title: "Watch it land",
    body: "Your votes appear on the leaderboard as soon as the payment is confirmed.",
    last: true,
  },
];

export default function VotingSteps() {
  return (
    <Section tone="cream">
      <Container className="grid grid-cols-1 gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <SectionHeader
          eyebrow="How voting works"
          title="Voting takes under a minute."
          lead="No account needed. Works the same on a smartphone or a basic phone."
        >
          <Link
            href="/events"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-primary px-[22px] py-[15px] font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Vote className="size-[18px]" />
            Find a live event
          </Link>
        </SectionHeader>

        <div className="border-t border-border">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.12}>
              <div className="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-5 border-b border-border px-2 py-[26px] md:grid-cols-[110px_minmax(0,1fr)] md:px-4">
                <span
                  className={cn(
                    "font-display text-5xl font-light leading-[0.85] md:text-[80px]",
                    s.last
                      ? "text-ticket-strong"
                      : "text-primary dark:text-secondary",
                  )}
                >
                  {s.n}
                </span>
                <div>
                  <h3 className="font-display text-[22px] md:text-[26px]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                    {s.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
