"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { Container, Section } from "@/components/shared/section";
import { Reveal } from "@/components/shared/reveal";

// A stat is only shown once it is big enough to help; small early numbers would undersell the platform
const items = [
  { key: "events", label: "events run on AAN", min: 3 },
  { key: "votes", label: "votes cast", min: 100 },
  { key: "ticketsSold", label: "tickets sold", min: 50 },
  { key: "institutions", label: "campuses and organisations", min: 2 },
] as const;

// Full class names so Tailwind can see them
const columns: Record<number, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

// Real platform totals from Convex, shown under the hero; hidden while loading or when too few qualify
export default function Totals() {
  const totals = useQuery(api.stats.publicTotals);
  if (!totals) return null;

  const shown = items.filter((i) => totals[i.key] >= i.min);
  if (shown.length < 2) return null;

  return (
    <Section spacing="none" className="border-y border-border">
      {/* Phones: one moving line, so long labels never get squeezed or cut */}
      <div className="aan-marquee overflow-hidden py-5 md:hidden">
        <div className="aan-marquee-left flex w-max [animation-duration:22s]">
          {[0, 1].map((copy) => (
            <dl key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-baseline">
              {shown.map((i) => (
                <div key={i.key} className="flex items-baseline gap-2 border-r border-border px-6">
                  <dt className="order-2 whitespace-nowrap text-sm text-muted-foreground">{i.label}</dt>
                  <dd className="font-display text-[28px] font-light leading-none tracking-tight tabular-nums">
                    {totals[i.key].toLocaleString("en-GB")}
                  </dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      </div>

      {/* Wider screens: the stats side by side */}
      <Container className="hidden md:block">
        <Reveal>
          <dl className={cn("grid divide-x divide-border py-10", columns[shown.length])}>
            {shown.map((i) => (
              <div key={i.key} className="flex min-w-0 flex-col-reverse px-2 text-center lg:px-6">
                <dt className="mt-2 text-sm leading-snug text-muted-foreground text-balance">{i.label}</dt>
                <dd className="font-display text-display font-light leading-none tracking-tight tabular-nums">
                  {totals[i.key].toLocaleString("en-GB")}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>
    </Section>
  );
}
