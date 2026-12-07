"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { NomineeProps } from "@/components/features/events/index";

type Handlers = {
  votingOpen: boolean;
  onVote: (n: NomineeProps) => void;
  onInfo: (n: NomineeProps) => void;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

// Nominee photo that falls back to initials when it is missing or fails to load
function Avatar({ n, className, sizes }: { n: NomineeProps; className: string; sizes: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent font-bold text-primary", className)}>
      {n.imageUrl && !failed ? (
        <Image fill src={n.imageUrl} alt="" sizes={sizes} className="object-cover" onError={() => setFailed(true)} />
      ) : (
        initials(n.fullName)
      )}
    </span>
  );
}

const voteLabel = (v: number) => `${v.toLocaleString("en-GB")} vote${v === 1 ? "" : "s"}`;

// Top three, the leader on navy
export function NomineePodium({ top, total, votingOpen, onVote, onInfo }: Handlers & { top: NomineeProps[]; total: number }) {
  return (
    <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
      {top.map((n, i) => {
        const lead = i === 0;
        const pct = total ? Math.round((n.votes / total) * 100) : 0;
        return (
          <li
            key={n.nomineeId}
            className={cn(
              "flex items-center gap-4 rounded-[22px] p-4 md:flex-col md:p-6 md:text-center",
              lead ? "bg-navy text-navy-foreground" : "border border-border bg-background",
            )}
          >
            <button type="button" onClick={() => onInfo(n)} aria-label={`About ${n.fullName}`} className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar
                n={n}
                sizes="88px"
                className={cn("size-14 border-[3px] text-base md:size-[88px] md:text-xl", lead ? "border-secondary" : "border-primary dark:border-secondary")}
              />
            </button>
            <div className="min-w-0 flex-1">
              <div className={cn("font-code text-[11px] uppercase tracking-[0.14em]", lead ? "text-secondary" : "text-muted-foreground")}>
                #{i + 1} · {n.nomineeCode}
              </div>
              <button type="button" onClick={() => onInfo(n)} className="mt-1 block max-w-full truncate text-left text-lg font-extrabold hover:underline md:mx-auto md:text-center">
                {n.fullName}
              </button>
              <div className={cn("mt-0.5 text-[13px]", lead ? "text-white/75" : "text-muted-foreground")}>
                {voteLabel(n.votes)} · {pct}%
              </div>
            </div>
            <button
              type="button"
              disabled={!votingOpen}
              onClick={() => onVote(n)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center rounded-full px-5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                lead
                  ? "bg-secondary text-ink hover:bg-secondary/90"
                  : "bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-secondary dark:text-ink",
              )}
            >
              {votingOpen ? "Vote" : "Closed"}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

// Everyone else, one row each; rank and vote bar only when counts are public
export function NomineeRows({
  rows,
  startRank,
  total,
  showVotes,
  votingOpen,
  onVote,
  onInfo,
}: Handlers & { rows: NomineeProps[]; startRank: number | null; total: number; showVotes: boolean }) {
  return (
    <ul className="rounded-[22px] border border-border bg-background px-3 md:px-5">
      {rows.map((n, i) => {
        const pct = total ? Math.max(2, Math.round((n.votes / total) * 100)) : 0;
        return (
          <li key={n.nomineeId} className="flex items-center gap-3 border-b border-border py-3.5 last:border-b-0 md:gap-4">
            {startRank !== null && (
              <span className="w-6 shrink-0 font-code text-[13px] text-muted-foreground">{startRank + i}</span>
            )}
            <button type="button" onClick={() => onInfo(n)} aria-label={`About ${n.fullName}`} className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar n={n} sizes="48px" className="size-11 text-sm md:size-12" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => onInfo(n)} className="truncate text-left font-extrabold hover:underline">
                  {n.fullName}
                </button>
                <span className="hidden shrink-0 rounded-full bg-muted px-2 py-0.5 font-code text-[11px] text-muted-foreground sm:inline">{n.nomineeCode}</span>
              </div>
              {showVotes ? (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary dark:bg-secondary" style={{ width: `${pct}%` }} />
                </div>
              ) : (
                <div className="mt-0.5 truncate text-sm text-muted-foreground">{n.description || `Code ${n.nomineeCode}`}</div>
              )}
            </div>
            {showVotes && (
              <span className="hidden w-24 shrink-0 text-right text-[13px] text-muted-foreground sm:block">{voteLabel(n.votes)}</span>
            )}
            <button
              type="button"
              disabled={!votingOpen}
              onClick={() => onVote(n)}
              className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-primary px-4 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50 md:min-h-11 md:px-5 dark:border-secondary dark:text-secondary dark:hover:bg-secondary dark:hover:text-ink"
            >
              {votingOpen ? "Vote" : "Closed"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function NomineeRowsSkeleton() {
  return (
    <div className="rounded-[22px] border border-border bg-background px-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-border py-4 last:border-b-0">
          <div className="size-12 animate-pulse rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-1.5 w-2/3 animate-pulse rounded-full bg-muted" />
          </div>
          <div className="h-11 w-20 animate-pulse rounded-full bg-muted" />
        </div>
      ))}
    </div>
  );
}
