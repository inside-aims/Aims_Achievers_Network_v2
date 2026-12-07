"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Search, X } from "lucide-react";
import type { NomineeProps } from "@/components/features/events/index";
import VotingModal from "@/components/features/events/voting-modal";
import InfoModal from "@/components/features/events/info-modal";
import { NomineePodium, NomineeRows, NomineeRowsSkeleton } from "@/components/features/events/nominee-leaderboard";
import { Container, Section } from "@/components/shared/section";
import { useCategoryNominees } from "@/hooks/use-category-nominees";
import { cn, getDaysLeft } from "@/lib/utils";
import { site } from "@/lib/site";

type Sort = "votes" | "az";

const priceLabel = (pesewas: number) => `GH₵ ${(pesewas / 100).toLocaleString("en-GH", { maximumFractionDigits: 2 })}`;

const pill = "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold transition-colors";

const CategoryNominees = ({ eventId, categoryId }: { eventId: string; categoryId: string }) => {
  const [voteFor, setVoteFor] = useState<NomineeProps | null>(null);
  const [infoFor, setInfoFor] = useState<NomineeProps | null>(null);
  const [query, setQuery] = useState("");
  const [sortChoice, setSortChoice] = useState<Sort | null>(null);

  const { category, votingConfig, nominees, showVotes, nominationsOpen, loading } = useCategoryNominees(eventId, categoryId);

  // Most votes first when counts are public, otherwise A–Z
  const sort: Sort = showVotes ? (sortChoice ?? "votes") : "az";

  const total = useMemo(() => nominees.reduce((s, n) => s + n.votes, 0), [nominees]);

  const sorted = useMemo(() => {
    const list = [...nominees];
    if (sort === "votes") list.sort((a, b) => b.votes - a.votes || a.fullName.localeCompare(b.fullName));
    else list.sort((a, b) => a.fullName.localeCompare(b.fullName));
    return list;
  }, [nominees, sort]);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? sorted.filter((n) => n.fullName.toLowerCase().includes(q) || n.nomineeCode.toLowerCase().includes(q))
    : sorted;

  // The top three only stand out on the full, ranked list with some votes in
  const podium = sort === "votes" && !q && sorted.length >= 3 && total > 0;
  const top = podium ? filtered.slice(0, 3) : [];
  const rest = podium ? filtered.slice(3) : filtered;

  if (!loading && !category) {
    return (
      <Section className="min-h-[60vh]">
        <Container className="flex flex-col items-center text-center">
          <h1 className="text-display">Category not found</h1>
          <p className="mt-3 text-lead text-muted-foreground">The link may be old, or the category was removed.</p>
          <Link href={`/events/${eventId}`} className={cn(pill, "mt-8 bg-primary text-primary-foreground hover:bg-primary/90")}>
            Back to the event
          </Link>
        </Container>
      </Section>
    );
  }

  const daysLeft = category ? getDaysLeft(category.eventEndDate) : 0;
  const votingOpen = Boolean(votingConfig?.votingOpen) && daysLeft > 0;
  const closesLabel = !votingOpen ? "Voting is closed" : daysLeft === 1 ? "Voting closes today" : `Voting closes in ${daysLeft} days`;

  return (
    <>
      {/* Header */}
      <Section spacing="none" className="border-b border-border">
        <Container className="pb-8 pt-8 md:pb-10 md:pt-10">
          <Link
            href={`/events/${eventId}`}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline dark:text-secondary"
          >
            <ArrowLeft className="size-4" />
            {category?.eventTitle ?? "Back to the event"}
          </Link>

          <div className="mt-3 flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
            <div className="max-w-3xl">
              {category ? (
                <h1 className="text-display-lg text-balance">{category.name}</h1>
              ) : (
                <div className="h-12 w-2/3 animate-pulse rounded-lg bg-muted md:h-16" />
              )}
              {category?.description && <p className="mt-3 text-lead text-muted-foreground">{category.description}</p>}
              {category && (
                <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
                  <span>
                    <b className="text-foreground">{nominees.length}</b> nominee{nominees.length === 1 ? "" : "s"}
                  </span>
                  {votingConfig && votingConfig.votingMode === "standard" && (
                    <span>
                      <b className="text-foreground">{priceLabel(votingConfig.pricePerVotePesewas)}</b> per vote
                    </span>
                  )}
                  <span className={cn(votingOpen && "text-foreground font-semibold")}>{closesLabel}</span>
                </p>
              )}
            </div>
            {category &&
              (nominationsOpen ? (
                <Link
                  href={`/nominations?${new URLSearchParams({ event: eventId, category: categoryId })}`}
                  className={cn(pill, "shrink-0 gap-2 self-start bg-secondary text-ink hover:bg-secondary/90 md:self-auto")}
                >
                  <Plus className="size-4" />
                  Nominate someone
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className={cn(pill, "shrink-0 cursor-not-allowed gap-2 self-start border border-border text-muted-foreground md:self-auto")}
                >
                  <Plus className="size-4" />
                  Nominations closed
                </span>
              ))}
          </div>

          {nominees.length > 4 && (
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative flex-1">
                <span className="sr-only">Search nominees</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or code"
                  className="h-12 w-full rounded-full bg-muted pl-11 pr-11 text-[15px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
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
              {showVotes && (
                <div className="flex gap-2" role="group" aria-label="Sort nominees">
                  {(
                    [
                      ["votes", "Most votes"],
                      ["az", "A–Z"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={sort === key}
                      onClick={() => setSortChoice(key)}
                      className={cn(
                        pill,
                        sort === key
                          ? "bg-primary text-primary-foreground dark:bg-secondary dark:text-ink"
                          : "border border-border hover:bg-accent",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </Container>
      </Section>

      {/* Nominees */}
      <Section tone="card" spacing="none" className="pb-20 pt-8 md:pb-24 md:pt-10">
        <Container>
          <div>
            {loading ? (
              <NomineeRowsSkeleton />
            ) : nominees.length === 0 ? (
              <div className="rounded-[22px] border border-dashed border-border px-6 py-16 text-center">
                <p className="text-title">No nominees yet</p>
                <p className="mt-2 text-muted-foreground">Nominees show here once the organizer approves them.</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-[22px] border border-dashed border-border px-6 py-16 text-center">
                <p className="text-title">No one matches &ldquo;{query}&rdquo;</p>
                <button type="button" onClick={() => setQuery("")} className="mt-3 font-bold text-primary hover:underline dark:text-secondary">
                  Clear search
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:gap-5">
                {top.length > 0 && (
                  <NomineePodium top={top} total={total} votingOpen={votingOpen} onVote={setVoteFor} onInfo={setInfoFor} />
                )}
                {rest.length > 0 && (
                  <NomineeRows
                    rows={rest}
                    startRank={sort === "votes" && showVotes && !q ? top.length + 1 : null}
                    total={total}
                    showVotes={showVotes}
                    votingOpen={votingOpen}
                    onVote={setVoteFor}
                    onInfo={setInfoFor}
                  />
                )}
              </div>
            )}

            {votingOpen && nominees.length > 0 && (
              <p className="mt-6 text-center text-sm text-muted-foreground">
                On a basic phone? Dial <b className="text-foreground">{site.ussd}</b>{" "}and enter the nominee&apos;s code.
              </p>
            )}
          </div>
        </Container>
      </Section>

      {voteFor && (
        <VotingModal
          open
          nominee={voteFor}
          categoryName={category?.name}
          votingConfig={votingConfig}
          setOpen={() => setVoteFor(null)}
        />
      )}

      {infoFor && category && (
        <InfoModal
          open
          nominee={infoFor}
          event={category.eventTitle}
          category={category.name}
          setOpen={() => setInfoFor(null)}
        />
      )}
    </>
  );
};

export default CategoryNominees;
