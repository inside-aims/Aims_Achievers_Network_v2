"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { Check, Loader2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Container, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogIcon, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Kind = "sponsor" | "media" | "outlet" | "other";

const WHO = [
  { title: "Brands", body: "Put your name on an award or a whole night." },
  { title: "Media", body: "Cover the nights and share the winners." },
  { title: "Outlets", body: "Make the plaques and trophies." },
  { title: "Campus groups", body: "Run your awards with us." },
];

const WAYS: { kind: Kind; title: string; who: string; body: string; perks: string[] }[] = [
  {
    kind: "sponsor",
    title: "Sponsor an award",
    who: "For brands",
    body: "Your name on one award category, from its voting page to the stage.",
    perks: ["Your logo on the category's voting page", "Named on stage when the winner is called", "Your brand on that award's plaque"],
  },
  {
    kind: "media",
    title: "Media partner",
    who: "For blogs, radio and TV",
    body: "Cover award nights and get early access to results and photos.",
    perks: ["Press access on the night", "The winners list before it's public", "Photos from our team to use"],
  },
  {
    kind: "outlet",
    title: "Outlet listing",
    who: "For plaque and trophy makers",
    body: "Get listed where organizers look when they need awards made.",
    perks: ["A listing with photos of your work", "Organizers message you directly", "Free to apply"],
  },
];

const CHOICES: { kind: Kind; label: string }[] = [
  { kind: "sponsor", label: "Sponsor an award" },
  { kind: "media", label: "Be a media partner" },
  { kind: "outlet", label: "Get listed as an outlet" },
  { kind: "other", label: "Something else" },
];

const NEXT = [
  { title: "We read it", body: "Someone on our team looks at every application." },
  { title: "We get in touch", body: "Within a few working days, to talk through what fits." },
  { title: "We plan it together", body: "Which events, what you get, and the cost." },
];

const EMPTY = { org: "", name: "", contact: "", town: "", message: "" };
const pillInput = "h-12 rounded-full px-4 text-[15px]";

const isKind = (v: string | null): v is Kind => v === "sponsor" || v === "media" || v === "outlet" || v === "other";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

export default function PartnerPage() {
  const params = useSearchParams();
  const initial = params.get("type");
  const [kind, setKind] = useState<Kind>(isKind(initial) ? initial : "sponsor");
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const send = useMutation(api.contactMessages.submit);

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const applyFor = (k: Kind) => {
    setKind(k);
    scrollTo("apply");
  };

  // Applications go to the same inbox as contact messages, tagged by type
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    const label = CHOICES.find((c) => c.kind === kind)?.label ?? "Partnership";
    const org = form.org.trim();
    try {
      await send({
        name: org ? `${form.name.trim()} (${org})` : form.name,
        contact: form.contact,
        topic: `Partnership: ${label}`,
        message: [org ? `Organisation: ${org}` : "", form.town.trim() ? `Town: ${form.town.trim()}` : "", form.message.trim()]
          .filter(Boolean)
          .join("\n\n"),
      });
      setSentTo(form.contact.trim());
      setForm(EMPTY);
    } catch (err) {
      setError(err instanceof ConvexError ? String(err.data) : "We couldn't send that. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Header: title beside who partners with us */}
      <Section tone="card" spacing="none" className="pb-12 pt-12 md:pb-16 md:pt-16">
        <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-14">
          <div>
            <h1 className="text-display-lg">Partner with us</h1>
            <p className="mt-4 max-w-xl text-lead text-muted-foreground">
              Award nights bring whole campuses into one room. Put your brand there, cover the night, or make the awards.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => scrollTo("apply")}
                className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-extrabold text-primary-foreground transition-colors hover:bg-primary/90 dark:bg-secondary dark:text-ink"
              >
                Apply to partner
              </button>
              <button
                type="button"
                onClick={() => scrollTo("ways")}
                className="inline-flex min-h-12 items-center rounded-full border border-border bg-background px-6 font-bold transition-colors hover:bg-accent"
              >
                See the ways to partner
              </button>
            </div>
          </div>
          <ul className="rounded-[24px] border border-border bg-background p-2">
            {WHO.map((w) => (
              <li key={w.title} className="border-b border-border px-4 py-3.5 last:border-b-0">
                <span className="block font-extrabold">{w.title}</span>
                <span className="text-sm text-muted-foreground">{w.body}</span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Ways to partner, one row each */}
      <Section id="ways" className="scroll-mt-20">
        <Container>
          <h2 className="text-display">Ways to partner</h2>
          <div className="mt-7 grid gap-3">
            {WAYS.map((w) => (
              <article
                key={w.kind}
                className="grid gap-5 rounded-[22px] border border-border bg-background p-5 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_auto] md:items-center md:gap-6 md:p-6"
              >
                <div>
                  <p className="text-[13px] font-extrabold text-muted-foreground">{w.who}</p>
                  <h3 className="mt-0.5 text-title">{w.title}</h3>
                  <p className="mt-1 text-[15px] text-muted-foreground">{w.body}</p>
                </div>
                <ul className="grid gap-1.5 text-[15px]">
                  {w.perks.map((p) => (
                    <li key={p} className="flex gap-2">
                      <Check className="mt-1 size-4 shrink-0 text-primary dark:text-secondary" strokeWidth={3} />
                      {p}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => applyFor(w.kind)}
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 font-bold transition-colors hover:bg-accent"
                >
                  Apply
                </button>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      {/* Apply: form beside what happens next */}
      <Section id="apply" tone="card" className="scroll-mt-20">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <h2 className="text-display">Apply to partner</h2>
            <ol className="mt-6 grid gap-4">
              {NEXT.map((n, i) => (
                <li key={n.title} className="flex gap-3.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground dark:bg-secondary dark:text-ink">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-extrabold">{n.title}</span>
                    <span className="text-sm text-muted-foreground">{n.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <form onSubmit={onSubmit} className="grid gap-5 rounded-[28px] border border-border bg-background p-6 md:p-8">
            <fieldset>
              <legend className="text-sm font-semibold">I want to</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {CHOICES.map((c) => (
                  <button
                    key={c.kind}
                    type="button"
                    aria-pressed={kind === c.kind}
                    onClick={() => setKind(c.kind)}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold transition-colors",
                      kind === c.kind
                        ? "bg-primary text-primary-foreground dark:bg-secondary dark:text-ink"
                        : "border border-border hover:bg-accent",
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="p-org">Organisation</Label>
                <Input id="p-org" value={form.org} onChange={set("org")} placeholder="Company or shop name" autoComplete="organization" className={pillInput} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-name">Your name</Label>
                <Input id="p-name" value={form.name} onChange={set("name")} placeholder="Ama Mensah" autoComplete="name" required className={pillInput} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-contact">Email or phone</Label>
                <Input id="p-contact" value={form.contact} onChange={set("contact")} placeholder="you@company.com" autoComplete="email" required className={pillInput} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-town">
                  Town <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input id="p-town" value={form.town} onChange={set("town")} placeholder="Accra" autoComplete="address-level2" className={pillInput} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-message">What do you have in mind?</Label>
              <Textarea
                id="p-message"
                value={form.message}
                onChange={set("message")}
                rows={4}
                required
                placeholder={kind === "outlet" ? "What you make, and where people can see your work." : "The events or audience you want to reach."}
                className="min-h-28 resize-y rounded-[20px] px-4 py-3 text-[15px]"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={sending} className="h-auto min-h-12 w-full rounded-full text-[15px] font-extrabold dark:bg-secondary dark:text-ink">
              {sending && <Loader2 className="size-4 animate-spin" />}
              {sending ? "Sending…" : "Send application"}
            </Button>
          </form>
        </Container>
      </Section>

      <Dialog open={sentTo !== null} onOpenChange={(o) => !o && setSentTo(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogIcon className="mb-2">
              <Check />
            </DialogIcon>
            <DialogTitle>Application sent</DialogTitle>
            <DialogDescription>Thanks. Someone on our team will get in touch at {sentTo} within a few working days.</DialogDescription>
          </DialogHeader>
          <Button className="w-full dark:bg-secondary dark:text-ink" onClick={() => setSentTo(null)}>
            Done
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
