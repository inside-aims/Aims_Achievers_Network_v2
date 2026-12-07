"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type CategoryFace = { name: string; avatarUrl: string };

type CategoryProps = {
  id: string;
  name: string;
  description: string;
  eventId: string;
  // Position in the list, shown as 01, 02... on phones so people can say "category 3"
  index: number;
  nomineeCount: number;
  faces: CategoryFace[];
  votingOpen: boolean;
  votePriceLabel: string;
};

const faceTones = [
  "bg-navy text-navy-foreground",
  "bg-secondary text-ink",
  "bg-org-soft text-org-strong",
  "bg-vote-soft text-vote-strong",
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

// One nominee's photo, falling back to their initials when there is no photo or it fails to load
function Face({ face, i }: { face: CategoryFace; i: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={cn(
        "relative -mr-2.5 grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-background text-[13px] font-bold",
        faceTones[i % faceTones.length],
      )}
      title={face.name}
    >
      {face.avatarUrl && !failed ? (
        <Image fill src={face.avatarUrl} alt="" sizes="44px" className="object-cover" onError={() => setFailed(true)} />
      ) : (
        initials(face.name)
      )}
    </span>
  );
}

const nomineeLabel = (n: number) => (n === 0 ? "Nominees coming soon" : `${n} nominee${n === 1 ? "" : "s"}`);

// Desktop: a card showing who is up for the award
export function CategoryFaceCard({ id, name, eventId, nomineeCount, faces, votingOpen, votePriceLabel }: CategoryProps) {
  const more = nomineeCount - faces.length;
  return (
    <Link
      href={`/events/${eventId}/${id}`}
      className="group flex h-full flex-col rounded-[22px] border border-border bg-background p-6 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex min-h-11 items-center">
        {faces.map((f, i) => (
          <Face key={`${f.name}-${i}`} face={f} i={i} />
        ))}
        {more > 0 && <span className="ml-5 text-[13px] text-muted-foreground">+{more} more</span>}
      </div>
      <h3 className="mt-5 text-title text-balance">{name}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {nomineeLabel(nomineeCount)}
        {votingOpen && votePriceLabel && ` · ${votePriceLabel} per vote`}
      </p>
      <span className="mt-auto pt-5">
        <span className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-primary text-sm font-bold text-primary-foreground transition-colors group-hover:bg-primary/90 dark:bg-secondary dark:text-ink">
          {votingOpen ? "See nominees and vote" : "See nominees"}
          <ArrowRight className="size-[15px] transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}

// Phones: one compact row per category
export function CategoryRow({ id, name, description, eventId, index, nomineeCount }: CategoryProps) {
  return (
    <li className="border-b border-border">
      <Link
        href={`/events/${eventId}/${id}`}
        className="group flex min-h-16 items-center gap-4 rounded-xl px-1 py-4 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="w-7 shrink-0 font-code text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold leading-snug">{name}</span>
          <span className="mt-0.5 block truncate text-sm text-muted-foreground">
            {description || nomineeLabel(nomineeCount)}
          </span>
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{nomineeCount > 0 && nomineeCount}</span>
        <ArrowRight className="size-[18px] shrink-0 text-primary transition-transform group-hover:translate-x-1 dark:text-secondary" />
      </Link>
    </li>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-[22px] border border-border bg-background p-6">
      <div className="flex">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="-mr-2.5 size-11 animate-pulse rounded-full border-[3px] border-background bg-muted" />
        ))}
      </div>
      <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
      <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
      <div className="mt-2 h-11 w-full animate-pulse rounded-full bg-muted" />
    </div>
  );
}
