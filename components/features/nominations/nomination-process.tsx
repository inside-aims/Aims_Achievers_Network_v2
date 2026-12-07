"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { ArrowLeft, ArrowRight, Camera, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { StepFormData } from "@/components/features/nominations/index";
import { DEPARTMENTS } from "@/components/features/nominations/departments";
import { RELATIONSHIP_OPTIONS, YEAR_OPTIONS, getLabel } from "@/components/features/nominations/nomination-options";
import { Container, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogIcon, DialogTitle } from "@/components/ui/dialog";
import { useEvents } from "@/hooks/use-events";
import { cn } from "@/lib/utils";

const STEPS = ["The award", "The nominee", "Why them", "About you"] as const;

const TIPS = [
  { title: "Pick the award", body: "Only events taking nominations right now show up." },
  { title: "Tell us about them", body: "A clear photo and a few honest lines go a long way." },
  { title: "The organizer reviews it", body: "Once approved, they get a nominee code and can be voted for." },
];

const emptyForm: StepFormData = {
  nominatorName: "",
  nominatorEmail: "",
  nominatorPhone: "",
  nominatorRelationship: "",
  eventName: "",
  eventCategory: "",
  nomineeName: "",
  nomineePhone: "",
  nomineeDepartment: "",
  nomineeYear: "",
  nomineeProgram: "",
  nomineePhoto: null,
  nominationReason: "",
  achievements: "",
};

const departmentOptions = DEPARTMENTS.map(({ label, value }) => ({ label, value }));

// Label + control, with an optional or required marker
function Field({ id, label, optional, children, className }: { id: string; label: string; optional?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {children}
    </div>
  );
}

function Choice({
  id,
  value,
  placeholder,
  options,
  disabled,
  onChange,
}: {
  id: string;
  value: string;
  placeholder: string;
  options: { label: string; value: string }[];
  disabled?: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value || undefined} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id={id} className="h-11 w-full rounded-full px-4 data-[size=default]:h-11">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const NominationProcess = () => {
  const searchParams = useSearchParams();
  const { events, loading: eventsLoading } = useEvents();
  const generatePhotoUploadUrl = useMutation(api.nominations.generatePhotoUploadUrl);
  const submitNomination = useMutation(api.nominations.submit);

  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentFor, setSentFor] = useState<{ name: string; eventSlug: string } | null>(null);
  const [formData, setFormData] = useState<StepFormData>({
    ...emptyForm,
    eventName: searchParams.get("event") ?? "",
    eventCategory: searchParams.get("category") ?? "",
  });

  // Only events that are taking nominations and have awards to nominate for
  const openEvents = useMemo(() => events.filter((e) => e.nominationsOpen && e.categories.length > 0), [events]);
  const eventOptions = openEvents.map((e) => ({ label: e.title, value: e.eventId }));
  const selectedEvent = openEvents.find((e) => e.eventId === formData.eventName);
  const categoryOptions = (selectedEvent?.categories ?? []).map((c) => ({ label: c.name, value: c.id }));
  const programOptions = DEPARTMENTS.find((d) => d.value === formData.nomineeDepartment)?.programs ?? [];

  // Preview of the chosen photo
  const photoUrl = useMemo(() => (formData.nomineePhoto ? URL.createObjectURL(formData.nomineePhoto) : null), [formData.nomineePhoto]);
  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  const set = (name: keyof StepFormData, value: string) => setFormData((prev) => ({ ...prev, [name]: value }));
  const onText = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(e.target.name as keyof StepFormData, e.target.value);
  const onPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFormData((prev) => ({ ...prev, nomineePhoto: file }));
  };

  const stepValid = (s: number): boolean => {
    const f = formData;
    switch (s) {
      case 0: return Boolean(selectedEvent && categoryOptions.some((c) => c.value === f.eventCategory));
      case 1: return Boolean(f.nomineeName && f.nomineePhone && f.nomineeDepartment && f.nomineeProgram && f.nomineeYear && f.nomineePhoto);
      case 2: return Boolean(f.nominationReason.trim());
      case 3: return Boolean(f.nominatorName && /\S+@\S+\.\S+/.test(f.nominatorEmail) && f.nominatorRelationship);
      default: return false;
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Upload the nominee photo to Convex storage first
      let photoStorageId: Id<"_storage"> | undefined;
      if (formData.nomineePhoto) {
        const uploadUrl = await generatePhotoUploadUrl();
        const uploadRes = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": formData.nomineePhoto.type || "image/jpeg" },
          body: formData.nomineePhoto,
        });
        if (!uploadRes.ok) throw new Error("Photo upload failed. Please try again.");
        const { storageId } = await uploadRes.json();
        photoStorageId = storageId;
      }

      await submitNomination({
        eventSlug: formData.eventName,
        categoryCode: formData.eventCategory,
        nomineeName: formData.nomineeName,
        nomineePhone: formData.nomineePhone || undefined,
        nomineeDepartment: formData.nomineeDepartment || undefined,
        nomineeYear: formData.nomineeYear || undefined,
        nomineeProgram: formData.nomineeProgram || undefined,
        photoStorageId,
        nominatorName: formData.nominatorName,
        nominatorEmail: formData.nominatorEmail,
        nominatorPhone: formData.nominatorPhone || undefined,
        nominatorRelationship: formData.nominatorRelationship,
        nominationReason: formData.nominationReason,
        achievements: formData.achievements || undefined,
      });

      setSentFor({ name: formData.nomineeName, eventSlug: formData.eventName });
    } catch (err) {
      toast.error(err instanceof ConvexError ? String(err.data) : err instanceof Error ? err.message : "Sending failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Keeps the award and your own details, clears the nominee
  const nominateAnother = () => {
    setFormData((prev) => ({
      ...emptyForm,
      eventName: prev.eventName,
      eventCategory: prev.eventCategory,
      nominatorName: prev.nominatorName,
      nominatorEmail: prev.nominatorEmail,
      nominatorPhone: prev.nominatorPhone,
    }));
    setStep(1);
    setSentFor(null);
  };

  const last = step === STEPS.length - 1;
  const categoryName = categoryOptions.find((c) => c.value === formData.eventCategory)?.label;

  return (
    <Section tone="card" spacing="none" className="pb-20 pt-10 md:pb-24 md:pt-14">
      <Container className="grid items-start gap-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-14">
        {/* Side guide */}
        <div>
          <h1 className="text-display-lg text-balance">Put someone forward</h1>
          <p className="mt-3 text-lead text-muted-foreground">Takes about 3 minutes. The organizer checks every nomination before it goes up for voting.</p>
          <ol className="mt-7 hidden gap-4 lg:grid">
            {TIPS.map((t, i) => (
              <li key={t.title} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-[13px] font-extrabold text-primary-foreground dark:bg-secondary dark:text-ink">
                  {i + 1}
                </span>
                <span className="text-[15px] leading-relaxed">
                  <b className="block">{t.title}</b>
                  <span className="text-muted-foreground">{t.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Form card */}
        <div className="rounded-[28px] border border-border bg-background p-5 shadow-[0_20px_50px_-30px_rgba(8,17,34,0.35)] sm:p-8">
          {!eventsLoading && openEvents.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-title">No events are taking nominations right now</p>
              <p className="mt-2 text-muted-foreground">Check back soon, or see what you can vote on.</p>
              <Link
                href="/events?show=vote"
                className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-6 font-bold text-primary-foreground hover:bg-primary/90 dark:bg-secondary dark:text-ink"
              >
                See events
              </Link>
            </div>
          ) : (
            <>
              {/* Progress */}
              <div className="flex gap-1.5" aria-hidden>
                {STEPS.map((s, i) => (
                  <span key={s} className={cn("h-[5px] flex-1 rounded-full transition-colors", i <= step ? "bg-primary dark:bg-secondary" : "bg-muted")} />
                ))}
              </div>
              <div className="mt-3 flex justify-between text-[13px] text-muted-foreground">
                <span>
                  Step {step + 1} of {STEPS.length}
                </span>
                {!last && <span>Next: {STEPS[step + 1]}</span>}
              </div>

              <h2 className="mt-5 text-[24px] font-extrabold leading-tight sm:text-[26px]">
                {
                  [
                    "Which award?",
                    "Who are you nominating?",
                    `Why does ${formData.nomineeName.split(" ")[0] || "this person"} deserve it?`,
                    "And who are you?",
                  ][step]
                }
              </h2>

              <div className="mt-5 grid gap-4 [&_[data-slot=input]]:h-11 [&_[data-slot=input]]:rounded-full [&_[data-slot=input]]:px-4 [&_textarea]:rounded-[20px] [&_textarea]:px-4 [&_textarea]:py-3">
                {step === 0 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id="eventName" label="Event">
                      <Choice
                        id="eventName"
                        value={formData.eventName}
                        placeholder={eventsLoading ? "Loading events…" : "Pick an event"}
                        options={eventOptions}
                        disabled={eventsLoading}
                        onChange={(v) => setFormData((p) => ({ ...p, eventName: v, eventCategory: "" }))}
                      />
                    </Field>
                    <Field id="eventCategory" label="Award">
                      <Choice
                        id="eventCategory"
                        value={formData.eventCategory}
                        placeholder={selectedEvent ? "Pick an award" : "Pick an event first"}
                        options={categoryOptions}
                        disabled={!selectedEvent}
                        onChange={(v) => set("eventCategory", v)}
                      />
                    </Field>
                  </div>
                )}

                {step === 1 && (
                  <>
                    <label className="flex cursor-pointer items-center gap-4">
                      <span
                        className={cn(
                          "relative grid size-[84px] shrink-0 place-items-center overflow-hidden rounded-full",
                          photoUrl ? "" : "border-2 border-dashed border-border text-muted-foreground",
                        )}
                      >
                        {photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photoUrl} alt="" className="size-full object-cover" />
                        ) : (
                          <Camera className="size-6" />
                        )}
                      </span>
                      <span className="text-sm">
                        <b className="block">{photoUrl ? "Change photo" : "Add a photo"}</b>
                        <span className="text-muted-foreground">A clear, recent photo of their face. It shows on the voting page.</span>
                      </span>
                      <input type="file" accept="image/*" className="sr-only" onChange={onPhoto} />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="nomineeName" label="Full name">
                        <Input id="nomineeName" name="nomineeName" value={formData.nomineeName} onChange={onText} placeholder="Ama Owusu" autoComplete="off" />
                      </Field>
                      <Field id="nomineePhone" label="Phone">
                        <Input id="nomineePhone" name="nomineePhone" type="tel" inputMode="tel" value={formData.nomineePhone} onChange={onText} placeholder="0551234567" />
                      </Field>
                    </div>
                    <Field id="nomineeDepartment" label="Department or faculty">
                      <Choice
                        id="nomineeDepartment"
                        value={formData.nomineeDepartment}
                        placeholder="Pick a department"
                        options={departmentOptions}
                        onChange={(v) => setFormData((p) => ({ ...p, nomineeDepartment: v, nomineeProgram: "" }))}
                      />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
                      <Field id="nomineeProgram" label="Programme">
                        <Choice
                          id="nomineeProgram"
                          value={formData.nomineeProgram}
                          placeholder={formData.nomineeDepartment ? "Pick a programme" : "Pick a department first"}
                          options={programOptions}
                          disabled={!formData.nomineeDepartment}
                          onChange={(v) => set("nomineeProgram", v)}
                        />
                      </Field>
                      <Field id="nomineeYear" label="Year">
                        <Choice id="nomineeYear" value={formData.nomineeYear} placeholder="Pick a year" options={YEAR_OPTIONS} onChange={(v) => set("nomineeYear", v)} />
                      </Field>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <Field id="nominationReason" label="What did they do, and who did it help?">
                      <Textarea id="nominationReason" name="nominationReason" rows={5} value={formData.nominationReason} onChange={onText} placeholder="A few honest lines are enough." />
                    </Field>
                    <Field id="achievements" label="Achievements or links" optional>
                      <Textarea id="achievements" name="achievements" rows={3} value={formData.achievements} onChange={onText} placeholder="Awards, projects, articles" />
                    </Field>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field id="nominatorName" label="Your name">
                        <Input id="nominatorName" name="nominatorName" value={formData.nominatorName} onChange={onText} placeholder="Kofi Mensah" autoComplete="name" />
                      </Field>
                      <Field id="nominatorEmail" label="Your email">
                        <Input id="nominatorEmail" name="nominatorEmail" type="email" value={formData.nominatorEmail} onChange={onText} placeholder="you@example.com" autoComplete="email" />
                      </Field>
                      <Field id="nominatorPhone" label="Your phone" optional>
                        <Input id="nominatorPhone" name="nominatorPhone" type="tel" inputMode="tel" value={formData.nominatorPhone} onChange={onText} placeholder="0551234567" autoComplete="tel" />
                      </Field>
                      <Field id="nominatorRelationship" label="How you know them">
                        <Choice
                          id="nominatorRelationship"
                          value={formData.nominatorRelationship}
                          placeholder="Pick one"
                          options={RELATIONSHIP_OPTIONS}
                          onChange={(v) => set("nominatorRelationship", v)}
                        />
                      </Field>
                    </div>
                    <div className="flex items-center gap-3 rounded-[18px] bg-muted p-3.5 text-sm">
                      {photoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photoUrl} alt="" className="size-11 shrink-0 rounded-full object-cover" />
                      )}
                      <span className="min-w-0">
                        Nominating <b>{formData.nomineeName}</b> for <b>{categoryName}</b>
                        <span className="block truncate text-muted-foreground">
                          {selectedEvent?.title} · {getLabel(YEAR_OPTIONS, formData.nomineeYear)}
                        </span>
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-7 flex gap-2.5">
                {step > 0 && (
                  <Button variant="outline" className="min-h-12 rounded-full px-6" onClick={() => setStep((s) => s - 1)} disabled={isSubmitting}>
                    <ArrowLeft className="size-4" />
                    Back
                  </Button>
                )}
                <Button
                  className="min-h-12 flex-1 rounded-full text-[15px] dark:bg-secondary dark:text-ink"
                  disabled={!stepValid(step) || isSubmitting}
                  onClick={() => (last ? handleSubmit() : setStep((s) => s + 1))}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending…
                    </>
                  ) : last ? (
                    <>
                      <Check className="size-4" />
                      Send nomination
                    </>
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </Container>

      {/* Sent */}
      <Dialog open={sentFor !== null} onOpenChange={(o) => !o && nominateAnother()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogIcon className="mb-2">
              <Check />
            </DialogIcon>
            <DialogTitle>Nomination sent</DialogTitle>
            <DialogDescription>
              The organizers will review {sentFor?.name.split(" ")[0]}&apos;s nomination. Once approved, they get a nominee code and show up on the voting page.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button variant="outline" className="w-full" onClick={nominateAnother}>
              Nominate someone else
            </Button>
            <Button asChild className="w-full dark:bg-secondary dark:text-ink">
              <Link href={sentFor ? `/events/${sentFor.eventSlug}` : "/events"}>Back to the event</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Section>
  );
};

export default NominationProcess;
