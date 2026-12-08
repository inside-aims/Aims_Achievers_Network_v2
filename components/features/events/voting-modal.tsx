'use client';

import { useState } from "react";
import Image from "next/image";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { NomineeProps, VotingConfig } from "@/components/features/events/index";
import { ArrowLeft, Copy, Check, Loader2, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

interface VotingModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  nominee: NomineeProps | null;
  votingConfig: VotingConfig | null;
  categoryName?: string;
}

type Tab = "online" | "ussd";

const USSD_STEPS = [
  `Dial ${site.ussd}`,
  "Select 1 for E-Voting",
  "Enter nominee code: {nomineeCode}",
  "Confirm the nominee details",
  "Enter the amount to vote with",
  "Approve the Mobile Money prompt",
];

const QUICK_PICKS = [10, 20, 50, 100];
const MAX_VOTES = 100000;

const ghs = (pesewas: number) => (pesewas / 100).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const VotingModal = ({ open, setOpen, nominee, votingConfig, categoryName }: VotingModalProps) => {
  const [activeTab, setActiveTab] = useState<Tab>("online");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [votes, setVotes] = useState<number>(10);
  const [selectedTierIndex, setSelectedTierIndex] = useState<number | null>(null);
  const [phoneError, setPhoneError] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const createPaymentIntent = useMutation(api.voting.createPaymentIntent);

  if (!nominee || !votingConfig) return null;

  const { nomineeCode, fullName, imageUrl } = nominee;
  const { votingMode, pricePerVotePesewas, bulkTiers, votingOpen } = votingConfig;

  // Derived values
  const isBulk = votingMode === "bulk";
  const selectedTier = isBulk && selectedTierIndex !== null ? bulkTiers[selectedTierIndex] : null;
  const resolvedAmountPesewas = isBulk ? (selectedTier?.amountPesewas ?? 0) : votes * pricePerVotePesewas;
  const resolvedVotes = isBulk ? (selectedTier?.votes ?? 0) : votes;
  const busy = status === "loading";

  const setVoteCount = (n: number) => setVotes(Math.min(MAX_VOTES, Math.max(1, Math.floor(n) || 1)));

  // Validation
  function validatePhone(value: string): boolean {
    if (!value) {
      setPhoneError("Phone number is required");
      return false;
    }
    if (!/^0[0-9]{9}$/.test(value.trim())) {
      setPhoneError("Enter a valid 10-digit Ghana number (e.g. 0551234567)");
      return false;
    }
    setPhoneError("");
    return true;
  }

  function isFormValid(): boolean {
    if (isBulk) return selectedTierIndex !== null && !phoneError && !!phone;
    return resolvedVotes >= 1 && !phoneError && !!phone;
  }

  // Submit
  async function handleProceed() {
    if (!validatePhone(phone)) return;
    if (!isFormValid()) return;

    setStatus("loading");
    setErrorMsg("");

    try {
      const { providerReference } = await createPaymentIntent({
        eventId: votingConfig.eventDocId as Id<"events">,
        nomineeId: nominee.nomineeId as Id<"nominees">,
        categoryId: votingConfig.categoryDocId as Id<"categories">,
        amountPesewas: resolvedAmountPesewas,
        provider: "paystack",
      });

      const resolvedEmail = email.trim() || `${phone}@voter.aimsachieversnetwork.com`;

      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: providerReference,
          amountPesewas: resolvedAmountPesewas,
          email: resolvedEmail,
          phone,
          metadata: {
            nominee_name: fullName,
            nominee_code: nomineeCode,
            nominee_id: nominee.nomineeId,
            phone_number: phone,
          },
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.authorization_url) {
        throw new Error(json.message ?? "Failed to initialize payment");
      }

      window.location.href = json.authorization_url;
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  function handleCopyCode() {
    navigator.clipboard.writeText(nomineeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  }

  function handleClose(val: boolean) {
    if (status === "loading") return; // prevent dismiss while redirecting
    setOpen(val);
    // Reset form on close
    setPhone("");
    setEmail("");
    setVotes(10);
    setSelectedTierIndex(null);
    setPhoneError("");
    setStatus("idle");
    setErrorMsg("");
    setActiveTab("online");
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        {/* Who you are voting for */}
        <DialogHeader className="items-center gap-0">
          <span className="relative mb-3.5 grid size-[76px] place-items-center overflow-hidden rounded-full bg-accent text-xl font-bold text-primary shadow-[0_12px_30px_-8px] shadow-primary/50">
            {imageUrl && !photoFailed ? (
              <Image fill src={imageUrl} alt="" sizes="76px" className="object-cover" onError={() => setPhotoFailed(true)} />
            ) : (
              fullName.slice(0, 1)
            )}
          </span>
          <DialogTitle>Vote for {fullName}</DialogTitle>
          <DialogDescription className="mt-1 text-sm">
            {categoryName ? `${categoryName} · ` : ""}code <span className="font-code font-semibold text-foreground">{nomineeCode}</span>
          </DialogDescription>
        </DialogHeader>

        {activeTab === "online" && (
          <div className="grid gap-5">
            {!votingOpen && (
              <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                Voting is closed for this event.
              </div>
            )}

            {/* Packs, for events that sell votes in bundles */}
            {isBulk && bulkTiers.length > 0 && (
              <fieldset className="grid gap-2.5">
                <legend className="mb-2.5 text-sm font-bold">Pick a bundle</legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {bulkTiers.map((tier, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={selectedTierIndex === i}
                      onClick={() => setSelectedTierIndex(i)}
                      disabled={busy}
                      className={cn(
                        "rounded-[18px] border-2 p-4 text-left transition-colors",
                        selectedTierIndex === i ? "border-primary bg-accent dark:border-secondary" : "border-border hover:border-primary/40",
                      )}
                    >
                      <span className="block font-display text-[28px] leading-none">{tier.votes.toLocaleString("en-GB")}</span>
                      <span className="mt-1 block text-[13px] text-muted-foreground">vote{tier.votes === 1 ? "" : "s"}</span>
                      <span className="mt-2.5 block font-extrabold">GH₵ {ghs(tier.amountPesewas)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {/* Number of votes */}
            {!isBulk && (
              <div>
                <Label htmlFor="vote-count" className="text-sm font-bold">
                  How many votes?
                  <span className="ml-auto font-normal text-muted-foreground">GH₵ {ghs(pricePerVotePesewas)} each</span>
                </Label>
                <div className="mt-2.5 flex items-center justify-between gap-3 rounded-full bg-muted p-2">
                  <button
                    type="button"
                    aria-label="One vote less"
                    onClick={() => setVoteCount(votes - 1)}
                    disabled={busy || votes <= 1}
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-background transition-opacity disabled:opacity-40"
                  >
                    <Minus className="size-5" />
                  </button>
                  <input
                    id="vote-count"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={MAX_VOTES}
                    value={votes}
                    onChange={(e) => setVoteCount(Number(e.target.value))}
                    disabled={busy}
                    className="w-full min-w-0 bg-transparent text-center font-display text-[34px] leading-none tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    aria-label="One vote more"
                    onClick={() => setVoteCount(votes + 1)}
                    disabled={busy}
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground dark:bg-secondary dark:text-ink"
                  >
                    <Plus className="size-5" />
                  </button>
                </div>
                <div className="mt-2.5 grid grid-cols-4 gap-2">
                  {QUICK_PICKS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={votes === n}
                      onClick={() => setVoteCount(n)}
                      disabled={busy}
                      className={cn(
                        "min-h-10 rounded-full border text-sm font-bold transition-colors",
                        votes === n ? "border-primary bg-primary text-primary-foreground dark:border-secondary dark:bg-secondary dark:text-ink" : "border-border hover:bg-accent",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Payer */}
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="phone">Mobile Money number</Label>
                <Input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="0551234567"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (phoneError) setPhoneError("");
                  }}
                  onBlur={() => phone && validatePhone(phone)}
                  aria-invalid={!!phoneError}
                  disabled={busy}
                />
                {phoneError && <p className="text-xs text-destructive">{phoneError}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="email">
                  Email for your receipt <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                />
              </div>
            </div>

            {status === "error" && (
              <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">{errorMsg}</div>
            )}

            <div className="grid gap-2.5">
              <Button className="w-full" onClick={handleProceed} disabled={!isFormValid() || !votingOpen || busy}>
                {busy ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Taking you to payment…
                  </>
                ) : resolvedAmountPesewas > 0 ? (
                  `Pay GH₵ ${ghs(resolvedAmountPesewas)}${resolvedVotes ? ` for ${resolvedVotes.toLocaleString("en-GB")} vote${resolvedVotes === 1 ? "" : "s"}` : ""}`
                ) : (
                  "Pick a bundle"
                )}
              </Button>
              <p className="whitespace-nowrap text-center text-xs text-muted-foreground">Mobile Money or card. You may get a code by SMS.</p>
              {votingOpen && (
                <button
                  type="button"
                  onClick={() => setActiveTab("ussd")}
                  disabled={busy}
                  className="mx-auto min-h-10 text-sm font-bold text-primary hover:underline dark:text-secondary"
                >
                  No data? Vote with {site.ussd}
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === "ussd" && (
          <div className="grid gap-4">
            <div className="flex items-center justify-between rounded-[18px] bg-muted px-5 py-4">
              <div>
                <p className="text-xs text-muted-foreground">Nominee code</p>
                <p className="mt-0.5 font-code text-2xl font-bold">{nomineeCode}</p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label={copied ? "Code copied" : "Copy code"}
                className="grid size-11 place-items-center rounded-full bg-background"
              >
                {copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
              </button>
            </div>

            <ol className="grid gap-2.5">
              {USSD_STEPS.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground dark:bg-secondary dark:text-ink">
                    {i + 1}
                  </span>
                  <span className="pt-1 text-sm leading-relaxed">{step.replace("{nomineeCode}", nomineeCode)}</span>
                </li>
              ))}
            </ol>

            <Button className="w-full" onClick={() => handleClose(false)}>
              Got it
            </Button>
            <button
              type="button"
              onClick={() => setActiveTab("online")}
              className="mx-auto inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-primary hover:underline dark:text-secondary"
            >
              <ArrowLeft className="size-4" />
              Pay with Mobile Money or card instead
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default VotingModal;
