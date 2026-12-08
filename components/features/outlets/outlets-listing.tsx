"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BadgeCheck, MapPin, Phone, Search, SearchX, Star, Store, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Container, Section } from "@/components/shared/section";
import type { Outlet } from "@/components/features/outlets/index";
import { useOutlets } from "@/hooks/use-outlets";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

const digits = (n: string) => n.replace(/[^\d]/g, "");

const whatsappLink = (n: string) =>
  `https://wa.me/${digits(n)}?text=${encodeURIComponent(`Hi, I found you on ${site.name}. I'd like to order some awards.`)}`;

const ORDER_STEPS = [
  { title: "Pick an outlet", body: "Look through their past work below." },
  { title: "Message them", body: "Send your list of awards on WhatsApp, or call." },
  { title: "Agree and collect", body: "Price, design and pickup are between you and them." },
];

// Swipeable work photos; links that fail to load are dropped
function WorkPhotos({ outlet }: { outlet: Outlet }) {
  const [broken, setBroken] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const photos = outlet.portfolioImages.filter((p) => !broken.includes(p));
  const i = Math.min(at, Math.max(photos.length - 1, 0));
  const go = (step: number) => photos.length > 1 && setAt((i + step + photos.length) % photos.length);

  if (photos.length === 0) {
    return (
      <div className="grid h-56 place-items-center bg-accent font-display text-[40px] font-light text-primary dark:text-secondary">
        {outlet.name.slice(0, 1)}
      </div>
    );
  }

  return (
    <div className="relative h-56 overflow-hidden bg-muted">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={photos[i]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          drag={photos.length > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.4}
          onDragEnd={(_, info) => {
            if (info.offset.x < -50) go(1);
            else if (info.offset.x > 50) go(-1);
          }}
          className="absolute inset-0 touch-pan-y"
        >
          <Image
            src={photos[i]}
            alt={`Work by ${outlet.name}`}
            fill
            draggable={false}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="pointer-events-none select-none object-cover"
            onError={() => setBroken((b) => [...b, photos[i]])}
          />
        </motion.div>
      </AnimatePresence>
      {photos.length > 1 && (
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {photos.map((p, k) => (
            <button
              key={p}
              type="button"
              onClick={() => setAt(k)}
              aria-label={`Photo ${k + 1} of ${photos.length}`}
              aria-current={k === i}
              className="grid h-6 place-items-center"
            >
              <span className={cn("block h-[7px] rounded-full transition-all", k === i ? "w-[18px] bg-white" : "w-[7px] bg-white/60")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function OutletCard({ outlet }: { outlet: Outlet }) {
  const shown = outlet.specialties.slice(0, 3);
  const more = outlet.specialties.length - shown.length;
  return (
    <article className="flex flex-col overflow-hidden rounded-[24px] border border-border bg-background">
      <WorkPhotos outlet={outlet} />
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[19px] font-extrabold leading-tight">{outlet.name}</h2>
          {outlet.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-vote-soft px-2.5 py-1 text-xs font-extrabold text-vote-strong">
              <BadgeCheck className="size-3.5" />
              Verified
            </span>
          )}
        </div>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {outlet.location}
          </span>
          {outlet.rating > 0 && (
            <span className="inline-flex items-center gap-1">
              <Star className="size-3.5 fill-secondary text-secondary" />
              {outlet.rating.toFixed(1)}
            </span>
          )}
          {outlet.responseTime && <span>Replies in {outlet.responseTime}</span>}
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {shown.map((s) => (
            <li key={s} className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold">
              {s}
            </li>
          ))}
          {more > 0 && <li className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">+{more} more</li>}
        </ul>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
          {outlet.whatsapp && (
            <a
              href={whatsappLink(outlet.whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-vote-strong font-extrabold text-white transition-opacity hover:opacity-90"
            >
              <FaWhatsapp className="size-[18px]" />
              WhatsApp
            </a>
          )}
          {outlet.phone && (
            <a
              href={`tel:+${digits(outlet.phone)}`}
              className={cn(
                "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border font-bold transition-colors hover:bg-accent",
                !outlet.whatsapp && "col-span-2",
              )}
            >
              <Phone className="size-4" />
              Call
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

// Same shape as a card, so the page doesn't jump when outlets arrive
function OutletCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[24px] border border-border bg-background">
      <div className="h-56 animate-pulse bg-muted" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-5 w-2/3 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-4/5 animate-pulse rounded-md bg-muted" />
        <div className="flex gap-1.5">
          {[16, 20, 14].map((w) => (
            <div key={w} className="h-6 animate-pulse rounded-full bg-muted" style={{ width: `${w * 4}px` }} />
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="h-12 animate-pulse rounded-full bg-muted" />
          <div className="h-12 animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function OutletsListing() {
  const { outlets, loading } = useOutlets();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const shown = outlets.filter((o) => {
    if (!q) return true;
    return [o.name, o.location, ...o.specialties].some((v) => v.toLowerCase().includes(q));
  });

  const reset = () => setQuery("");

  return (
    <>
      {/* Header: title and search beside how ordering works */}
      <Section tone="background" spacing="none" className="pb-12 pt-12 md:pb-16 md:pt-16">
        <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-14">
          <div>
            <h1 className="text-display-lg text-balance">Get your plaques made</h1>
            <p className="mt-3 max-w-xl text-lead text-muted-foreground">
              Outlets we&apos;ve worked with for award nights. Message them directly to order.
            </p>
            <div className="mt-7 max-w-xl">
              <label className="relative block">
                <span className="sr-only">Search outlets</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name, town or item"
                  className="h-12 w-full rounded-full border border-border bg-background pl-11 pr-11 text-[15px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full hover:bg-accent"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </label>
            </div>
          </div>

          <ol className="grid gap-5 rounded-[24px] bg-card p-6 md:p-7">
            {ORDER_STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground dark:bg-secondary dark:text-ink">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-extrabold">{step.title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Outlets as cards */}
      <Section tone="card" spacing="none" className="pb-14 pt-8 md:pb-16 md:pt-10">
        <Container>
          {loading ? (
            <div aria-busy="true" aria-label="Loading outlets" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {[0, 1, 2].map((i) => (
                <OutletCardSkeleton key={i} />
              ))}
            </div>
          ) : outlets.length === 0 ? (
            <div className="flex flex-col items-center rounded-[24px] border border-dashed border-border bg-background px-6 py-16 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-accent text-primary dark:text-secondary">
                <Store className="size-7" />
              </span>
              <p className="mt-5 text-title">No outlets listed yet</p>
              <p className="mt-2 max-w-sm text-muted-foreground">We&apos;re adding makers we&apos;ve worked with. Check back soon.</p>
              <Link href="/become-partner?type=outlet#apply" className="mt-5 font-bold text-primary hover:underline dark:text-secondary">
                Make awards? Apply to be listed
              </Link>
            </div>
          ) : shown.length === 0 ? (
            <div className="flex flex-col items-center rounded-[24px] border border-dashed border-border bg-background px-6 py-16 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-accent text-primary dark:text-secondary">
                <SearchX className="size-7" />
              </span>
              <p className="mt-5 text-title">No outlet matches &ldquo;{query.trim()}&rdquo;</p>
              <p className="mt-2 text-muted-foreground">Try a town, or what you need made, like plaques or medals.</p>
              <button
                type="button"
                onClick={reset}
                className="mt-5 inline-flex min-h-11 items-center rounded-full border border-border px-5 font-bold transition-colors hover:bg-accent"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {shown.map((o) => (
                <OutletCard key={o.id} outlet={o} />
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* Join as an outlet */}
      <Section spacing="compact">
        <Container>
          <div className="flex flex-col gap-6 rounded-[28px] bg-ink p-8 text-ink-foreground md:flex-row md:items-center md:justify-between md:p-10">
            <div>
              <p className="font-display text-[30px] font-light leading-tight md:text-[36px]">Make awards? Get listed.</p>
              <p className="mt-2 text-white/75">Organizers on {site.name} look here when they need plaques made.</p>
            </div>
            <Link
              href="/become-partner?type=outlet#apply"
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-secondary px-7 font-extrabold text-ink transition-colors hover:bg-secondary/90"
            >
              Apply to be listed
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
