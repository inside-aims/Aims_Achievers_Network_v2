"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Mail, Phone, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EventDetails } from "@/components/features/events/event-details-section";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

const pill =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-bold transition-colors hover:bg-accent";

// Builds only the sections the organizer actually filled in
function buildItems(d: EventDetails): { key: string; title: string; body: ReactNode }[] {
  const items: { key: string; title: string; body: ReactNode }[] = [];

  if (d.agenda.length) {
    items.push({
      key: "agenda",
      title: "Agenda",
      body: (
        <ol className="grid gap-3">
          {d.agenda.map((a, i) => (
            <li key={i} className="grid grid-cols-[84px_minmax(0,1fr)] gap-3">
              <span className="pt-0.5 font-code text-[13px] text-ticket-strong dark:text-secondary">{a.time}</span>
              <span>
                <span className="block font-semibold text-foreground">{a.title}</span>
                {a.description && <span className="mt-0.5 block text-sm">{a.description}</span>}
              </span>
            </li>
          ))}
        </ol>
      ),
    });
  }

  if (d.lineup.length) {
    items.push({
      key: "lineup",
      title: "Lineup",
      body: (
        <ul className="grid gap-4 sm:grid-cols-2">
          {d.lineup.map((p, i) => (
            <li key={i} className="flex items-center gap-3">
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt="" className="size-12 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                  {initials(p.name)}
                </span>
              )}
              <span className="min-w-0">
                <span className="block truncate font-semibold text-foreground">{p.name}</span>
                <span className="block truncate text-sm">{p.role}</span>
              </span>
            </li>
          ))}
        </ul>
      ),
    });
  }

  const facts = [
    d.dressCode && ["Dress code", d.dressCode],
    d.ageRestriction && ["Age", d.ageRestriction],
    d.venueNotes && ["Venue", d.venueNotes],
  ].filter(Boolean) as [string, string][];
  if (facts.length) {
    items.push({
      key: "facts",
      title: facts.map(([k]) => k.toLowerCase()).join(", ").replace(/^./, (c) => c.toUpperCase()),
      body: (
        <dl className="grid gap-3">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm">{k}</dt>
              <dd className="mt-0.5 font-semibold text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      ),
    });
  }

  if (d.faqs.length) {
    items.push({
      key: "faqs",
      title: "Questions people ask",
      body: (
        <dl className="grid gap-4">
          {d.faqs.map((f, i) => (
            <div key={i}>
              <dt className="font-semibold text-foreground">{f.question}</dt>
              <dd className="mt-1">{f.answer}</dd>
            </div>
          ))}
        </dl>
      ),
    });
  }

  if (d.refundPolicy || d.termsNote) {
    items.push({
      key: "policies",
      title: "Refunds and terms",
      body: (
        <div className="grid gap-3 whitespace-pre-line">
          {d.refundPolicy && <p>{d.refundPolicy}</p>}
          {d.termsNote && <p>{d.termsNote}</p>}
        </div>
      ),
    });
  }

  if (d.contactEmail || d.contactPhone || d.socialLinks.length) {
    items.push({
      key: "contact",
      title: "Contact the organizer",
      body: (
        <div className="flex flex-wrap gap-2">
          {d.contactEmail && (
            <a href={`mailto:${d.contactEmail}`} className={pill}>
              <Mail className="size-4" />
              {d.contactEmail}
            </a>
          )}
          {d.contactPhone && (
            <a href={`tel:${d.contactPhone.replace(/\s+/g, "")}`} className={pill}>
              <Phone className="size-4" />
              {d.contactPhone}
            </a>
          )}
          {d.socialLinks.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className={cn(pill, "capitalize")}>
              {s.platform}
              <ExternalLink className="size-3.5" />
            </a>
          ))}
        </div>
      ),
    });
  }

  if (d.sponsors.length) {
    items.push({
      key: "sponsors",
      title: "Sponsors",
      body: (
        <ul className="flex flex-wrap items-center gap-3">
          {d.sponsors.map((s, i) => (
            <li key={i} className="flex min-h-14 items-center rounded-2xl border border-border bg-background px-4">
              {s.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.logoUrl} alt={s.name} className="max-h-9 w-auto max-w-[120px] object-contain" />
              ) : (
                <span className="font-semibold text-foreground">{s.name}</span>
              )}
            </li>
          ))}
        </ul>
      ),
    });
  }

  return items;
}

// "About the night" as an accordion: the first section starts open
export default function EventInfoAccordion({ details }: { details: EventDetails }) {
  const items = buildItems(details);
  const [open, setOpen] = useState(0);

  return (
    <div className="grid gap-2.5">
      {items.map((it, i) => {
        const isOpen = open === i;
        const id = `event-info-${it.key}`;
        return (
          <div key={it.key} className="overflow-hidden rounded-[18px] border border-border bg-background">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex min-h-[60px] w-full items-center justify-between gap-4 px-[22px] text-left text-[17px] font-bold transition-colors hover:bg-accent/60"
              >
                {it.title}
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-300",
                    isOpen ? "rotate-45 bg-primary text-secondary dark:bg-secondary dark:text-ink" : "bg-accent text-primary dark:text-secondary",
                  )}
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={id}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                  className="overflow-hidden"
                >
                  <div className="px-[22px] pb-[22px] text-[15px] leading-relaxed text-muted-foreground">{it.body}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
