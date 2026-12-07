"use client";

import { useState, useSyncExternalStore } from "react";
import { useQuery } from "convex/react";
import { ChevronLeft, ChevronRight, Loader2, Plus, Search } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Container, Section } from "@/components/shared/section";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import QRCodeDisplay from "./qr-code-display";
import type { LookupMode, Ticket, TicketStatus } from "./index";

const MODES: { key: LookupMode; label: string; placeholder: string; type: string }[] = [
  { key: "email", label: "Email", placeholder: "you@example.com", type: "email" },
  { key: "phone", label: "Phone", placeholder: "0551234567", type: "tel" },
  { key: "code", label: "Ticket code", placeholder: "RSN-8KQ2-41", type: "text" },
];

// Wide screens use one box, so work out what was typed
function detectMode(value: string): LookupMode {
  if (value.includes("@")) return "email";
  const digits = value.replace(/[\s+()-]/g, "");
  if (/^\d{9,15}$/.test(digits)) return "phone";
  return "code";
}

const statusLook: Record<TicketStatus, { label: string; className: string }> = {
  valid: { label: "Valid", className: "bg-vote-soft text-vote-strong" },
  used: { label: "Checked in", className: "bg-muted text-muted-foreground" },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive" },
};

function StatusPill({ status, className }: { status: TicketStatus; className?: string }) {
  const s = statusLook[status];
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-extrabold", s.className, className)}>{s.label}</span>;
}

const dateLabel = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};

const WIDE = "(min-width: 768px)";
const subscribeWide = (cb: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const today = () => new Date().toISOString().slice(0, 10);

// Same event, same night: one group
function groupByEvent(tickets: Ticket[]) {
  const groups = new Map<string, Ticket[]>();
  for (const t of tickets) {
    const key = `${t.eventId}|${t.eventDate}`;
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  return [...groups.values()];
}

const TicketsView = () => {
  const [mode, setMode] = useState<LookupMode>("email");
  const [value, setValue] = useState("");
  const [search, setSearch] = useState<{ mode: LookupMode; value: string } | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showPast, setShowPast] = useState(false);
  // One box on wide screens, Email / Phone / Code choice on phones
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);

  const emailResults = useQuery(api.tickets.lookupByEmail, search?.mode === "email" ? { email: search.value } : "skip");
  const phoneResults = useQuery(api.tickets.lookupByPhone, search?.mode === "phone" ? { phone: search.value } : "skip");
  const codeResult = useQuery(api.tickets.lookupByCode, search?.mode === "code" ? { code: search.value } : "skip");

  const raw =
    search === null ? null : search.mode === "email" ? emailResults : search.mode === "phone" ? phoneResults : codeResult === undefined ? undefined : codeResult ? [codeResult] : [];
  const searching = search !== null && raw === undefined;
  const results = (raw ?? null) as Ticket[] | null;

  const now = today();
  const upcoming = (results ?? []).filter((t) => t.eventDate >= now).sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  const past = (results ?? []).filter((t) => t.eventDate < now).sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  // The modal steps through tickets in the order they are shown
  const ordered = [...upcoming, ...past];
  const open = openIndex !== null ? ordered[openIndex] : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!v) return;
    setSearch({ mode: wide ? detectMode(v) : mode, value: v });
    setShowPast(false);
  }

  const active = MODES.find((m) => m.key === mode)!;

  return (
    <>
      <Section spacing="none" className="border-b border-border">
        <Container className="grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
          <div>
            <h1 className="text-display-lg">Find my ticket</h1>
            <p className="mt-3 max-w-xl text-lead text-muted-foreground">
              Use the email, phone number or ticket code you bought with. Your QR code shows right here.
            </p>

            <form onSubmit={submit} className="mt-7 max-w-2xl">
              {/* Phones: say what you are typing */}
              <div className="mb-3 flex gap-2 md:hidden" role="group" aria-label="Look up by">
                {MODES.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={mode === m.key}
                    onClick={() => setMode(m.key)}
                    className={cn(
                      "min-h-11 flex-1 rounded-full text-sm font-bold transition-colors",
                      mode === m.key ? "bg-primary text-primary-foreground dark:bg-secondary dark:text-ink" : "border border-border bg-background",
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2.5 md:flex-row md:gap-2 md:rounded-full md:bg-muted md:p-2">
                <label className="flex-1">
                  <span className="sr-only">Email, phone or ticket code</span>
                  <input
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    inputMode={!wide && mode === "phone" ? "tel" : undefined}
                    placeholder={wide ? "Email, phone or ticket code" : active.placeholder}
                    className="h-12 w-full rounded-full border border-border bg-background px-5 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring md:border-0 md:bg-transparent"
                  />
                </label>
                <button
                  type="submit"
                  disabled={!value.trim() || searching}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 font-extrabold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60 dark:bg-secondary dark:text-ink"
                >
                  {searching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
                  Find ticket
                </button>
              </div>
            </form>

            <ul className="mt-6 grid gap-1.5 text-sm text-muted-foreground">
              <li>Can&apos;t find it? Check the spam folder of the email you used.</li>
              <li>Bought at an outlet? Use the phone number you gave them.</li>
            </ul>
          </div>

          {/* Sample ticket, wide screens only */}
          <div aria-hidden className="hidden -rotate-3 overflow-hidden rounded-[24px] bg-navy text-navy-foreground shadow-[0_30px_60px_-20px_rgba(11,26,51,0.45)] lg:block">
            <div className="p-6">
              <div className="font-code text-[11px] uppercase tracking-[0.14em] text-secondary">Your ticket</div>
              <div className="mt-1.5 text-[22px] font-extrabold">Event name</div>
              <div className="mt-1 text-[13px] text-white/70">Date · time · venue</div>
            </div>
            <div className="mx-[18px] border-t-2 border-dashed border-white/30" />
            <div className="flex items-center gap-5 p-6">
              <span className="rounded-[14px] bg-white p-2">
                <QRCodeDisplay value="AIMS-SAMPLE" size={104} />
              </span>
              <span className="font-code text-[13px] tracking-[0.12em]">AAN-XXXX-XX</span>
            </div>
          </div>
        </Container>
      </Section>

      {results !== null && (
        <Section tone="card" spacing="none" className="pb-20 pt-8 md:pb-24 md:pt-10">
          <Container className="max-w-4xl">
            <p className="text-[15px] text-muted-foreground">
              <b className="text-foreground">
                {results.length} ticket{results.length === 1 ? "" : "s"}
              </b>{" "}
              for {search?.value}
            </p>

            {results.length === 0 && (
              <div className="mt-5 rounded-[22px] border border-dashed border-border px-6 py-14 text-center">
                <p className="text-title">No tickets found</p>
                <p className="mx-auto mt-2 max-w-md text-muted-foreground">
                  Check for typos, or try the other details you used when buying: email, phone or the code from your receipt.
                </p>
              </div>
            )}

            {groupByEvent(upcoming).map((group) => (
              <div key={group[0].eventId + group[0].eventDate} className="mt-6">
                <h2 className="font-code text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
                  Coming up · {group[0].eventTitle} · {dateLabel(group[0].eventDate)}
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {group.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setOpenIndex(ordered.indexOf(t))}
                      className={cn(
                        "flex items-center gap-4 rounded-[20px] p-4 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        t.status === "valid" ? "bg-navy text-navy-foreground" : "border border-border bg-background",
                      )}
                    >
                      <span className="shrink-0 rounded-xl bg-white p-1.5">
                        <QRCodeDisplay value={t.ticketCode} size={68} />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <b className="truncate">{t.ticketTypeName}</b>
                          {t.status !== "valid" && <StatusPill status={t.status} />}
                        </span>
                        <span className={cn("block font-code text-xs", t.status === "valid" ? "text-white/70" : "text-muted-foreground")}>{t.ticketCode}</span>
                        <span className={cn("mt-1.5 block text-[13px] font-bold", t.status === "valid" ? "text-secondary" : "text-primary dark:text-secondary")}>
                          Tap to open
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {past.length > 0 && (
              <div className="mt-7 rounded-[18px] border border-border bg-background">
                <button
                  type="button"
                  aria-expanded={showPast}
                  onClick={() => setShowPast((s) => !s)}
                  className="flex min-h-14 w-full items-center justify-between px-5 text-left"
                >
                  <span>
                    <b>Past events</b>
                    <span className="text-muted-foreground">
                      {" "}
                      · {past.length} ticket{past.length === 1 ? "" : "s"}
                    </span>
                  </span>
                  <Plus className={cn("size-5 transition-transform", showPast && "rotate-45")} />
                </button>
                {showPast && (
                  <ul className="border-t border-border px-5">
                    {past.map((t) => (
                      <li key={t.id} className="border-b border-border last:border-b-0">
                        <button type="button" onClick={() => setOpenIndex(ordered.indexOf(t))} className="flex w-full items-center gap-3 py-3.5 text-left">
                          <span className="min-w-0 flex-1">
                            <b className="block truncate">{t.eventTitle}</b>
                            <span className="block text-[13px] text-muted-foreground">
                              {t.ticketTypeName} · {dateLabel(t.eventDate)}
                            </span>
                          </span>
                          <StatusPill status={t.status} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Container>
        </Section>
      )}

      {/* Open ticket */}
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpenIndex(null)}>
        <DialogContent className="gap-4 bg-card sm:max-w-[460px] sm:p-6">
          {open && (
            <>
              <div className="overflow-hidden rounded-[24px] border border-border bg-background">
                <div className="bg-navy p-6 text-navy-foreground">
                  <div className="flex items-center justify-between gap-3 pr-10 sm:pr-8">
                    <span className="font-code text-[11px] uppercase tracking-[0.14em] text-secondary">{open.ticketTypeName}</span>
                    <StatusPill status={open.status} />
                  </div>
                  <DialogTitle className="mt-2.5 text-left font-display text-[28px] font-light leading-tight">{open.eventTitle}</DialogTitle>
                  <DialogDescription className="mt-1.5 text-left text-sm text-white/75">
                    {[dateLabel(open.eventDate), open.eventTime, open.venue].filter(Boolean).join(" · ")}
                  </DialogDescription>
                </div>
                <div className="mx-[18px] border-t-2 border-dashed border-border" />
                <div className="grid justify-items-center gap-3 p-6">
                  {/* QR needs a white background to scan */}
                  <span className={cn("rounded-2xl bg-white p-2", open.status !== "valid" && "opacity-40")}>
                    <QRCodeDisplay value={open.ticketCode} size={208} />
                  </span>
                  <span className="font-code text-[15px] font-bold tracking-[0.2em]">{open.ticketCode}</span>
                  <span className="text-center text-[13px] text-muted-foreground">
                    {open.holderName} · {open.status === "valid" ? "show this at the gate" : open.status === "used" ? "already checked in" : "this ticket was cancelled"}
                  </span>
                </div>
              </div>
              {ordered.length > 1 && openIndex !== null && (
                <div className="flex items-center justify-between text-sm font-bold">
                  <button
                    type="button"
                    disabled={openIndex === 0}
                    onClick={() => setOpenIndex(openIndex - 1)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-primary disabled:text-muted-foreground/50 dark:text-secondary"
                  >
                    <ChevronLeft className="size-4" />
                    Prev
                  </button>
                  <span className="font-medium text-muted-foreground">
                    Ticket {openIndex + 1} of {ordered.length}
                  </span>
                  <button
                    type="button"
                    disabled={openIndex === ordered.length - 1}
                    onClick={() => setOpenIndex(openIndex + 1)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-primary disabled:text-muted-foreground/50 dark:text-secondary"
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TicketsView;
