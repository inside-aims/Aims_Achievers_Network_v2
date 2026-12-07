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

// Full class names so Tailwind can see them; every stat stays on one row, phones included
const columns: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

// Real platform totals from Convex, shown under the hero; hidden while loading or when too few qualify
export default function Totals() {
  const totals = useQuery(api.stats.publicTotals);
  if (!totals) return null;

  const shown = items.filter((i) => totals[i.key] >= i.min);
  if (shown.length < 2) return null;

  return (
    <Section spacing="none" className="border-y border-border">
      <Container>
        <Reveal>
          <dl className={cn("grid divide-x divide-border py-6 md:py-10", columns[shown.length])}>
            {shown.map((i) => (
              <div key={i.key} className="flex min-w-0 flex-col-reverse px-1.5 text-center sm:px-2 lg:px-6">
                <dt className="mt-1.5 text-[11px] leading-snug text-muted-foreground text-balance sm:mt-2 sm:text-sm">{i.label}</dt>
                <dd className="font-display text-[26px] font-light leading-none tracking-tight tabular-nums sm:text-display">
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
