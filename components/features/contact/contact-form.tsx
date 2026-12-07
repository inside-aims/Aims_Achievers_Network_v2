"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { Check, Loader2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogIcon, DialogTitle } from "@/components/ui/dialog";

const pillInput = "h-12 rounded-full px-4 text-[15px]";

const EMPTY = { name: "", contact: "", message: "" };

// Single centred card; messages are stored and emailed to the team
export default function ContactForm() {
  const send = useMutation(api.contactMessages.submit);
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      await send(form);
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
      <form onSubmit={onSubmit} className="grid gap-5 rounded-[28px] border border-border bg-background p-6 md:p-8">
        <h2 className="font-display text-[30px] font-light leading-tight md:text-[36px]">Send us a message</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="contact-name">Your name</Label>
            <Input id="contact-name" value={form.name} onChange={set("name")} placeholder="Ama Mensah" autoComplete="name" required className={pillInput} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="contact-reply">Email or phone</Label>
            <Input id="contact-reply" value={form.contact} onChange={set("contact")} placeholder="you@example.com" autoComplete="email" required className={pillInput} />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="contact-message">Message</Label>
          <Textarea
            id="contact-message"
            value={form.message}
            onChange={set("message")}
            rows={5}
            placeholder="Tell us what happened, and the event name if it's about one."
            className="min-h-32 resize-y rounded-[20px] px-4 py-3 text-[15px]"
            required
          />
        </div>
        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={sending} className="h-auto min-h-12 w-full rounded-full text-[15px] font-extrabold dark:bg-secondary dark:text-ink">
          {sending && <Loader2 className="size-4 animate-spin" />}
          {sending ? "Sending…" : "Send message"}
        </Button>
      </form>

      <Dialog open={sentTo !== null} onOpenChange={(o) => !o && setSentTo(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogIcon className="mb-2">
              <Check />
            </DialogIcon>
            <DialogTitle>Message sent</DialogTitle>
            <DialogDescription>A person on our team will reply to {sentTo}, usually within a working day.</DialogDescription>
          </DialogHeader>
          <Button className="w-full dark:bg-secondary dark:text-ink" onClick={() => setSentTo(null)}>
            Done
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
