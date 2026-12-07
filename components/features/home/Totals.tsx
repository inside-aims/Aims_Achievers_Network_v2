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
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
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
          <dl className={cn("grid grid-cols-2 gap-y-8 py-8 md:py-10", columns[shown.length])}>
            {shown.map((i) => (
              <div key={i.key} className="flex flex-col-reverse px-2 text-center lg:px-6">
                <dt className="mt-2 text-sm text-muted-foreground">{i.label}</dt>
                <dd className="text-display leading-none">{totals[i.key].toLocaleString("en-GB")}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>
    </Section>
  );
}
