"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Plus, QrCode } from "lucide-react";
import StartEventButton from "@/components/shared/start-event-button";
import { cn } from "@/lib/utils";
import { EASE_OUT, Reveal } from "@/components/shared/reveal";
import { site } from "@/lib/site";
import { Container, Section, SectionHeader } from "@/components/shared/section";

// Organizer questions first: the home page is where organizers decide
const faqs = [
  {
    q: "What does it cost to run an event?",
    a: "Nothing upfront and no monthly plan. A platform fee comes off what you collect, and the rest is paid out to you."
  },
  {
    q: "How do I host my event on AAN?",
    a: "Send a request through Start an event. Our team will set up your organizer account and walk you through it."
  },
  {
    q: "When do organizers get paid?",
    a: "Payouts go straight to the organizer's mobile money or bank account once the event closes. No manual invoicing."
  },
  {
    q: "How do I vote?",
    a: "Open the event, pick your nominee and the number of votes, then pay with Mobile Money or card. Your votes count as soon as the payment is confirmed."
  },
  {
    q: "Do I need an account to vote?",
    a: "No. Voting and buying tickets need no account, just a phone number or email for the payment."
  },
  {
    q: "Can I vote without internet?",
    a: `Yes. Dial ${site.ussd} on any phone, enter the nominee code, choose your votes and approve the MoMo prompt.`
  },
  {
    q: "I lost my ticket. How do I find it?",
    a: "Go to Find my ticket and search with the email, phone number or ticket code you used."
  }
];

export default function FaqClose() {
  const [open, setOpen] = useState(0);

  return (
    <Section>
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <SectionHeader
            title="Common questions"
            lead={
              <>
                Can&apos;t find it here?{" "}
                <Link
                  href="/contact"
                  className="font-bold text-primary underline-offset-4 hover:underline dark:text-secondary"
                >
                  Contact us
                </Link>
                .
              </>
            }
          />

          <div className="border-t border-border">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              const id = `faq-${i}`;
              return (
                <div key={f.q} className="border-b border-border">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={id}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="flex w-full items-center justify-between gap-4 px-2 py-5 text-left text-[17px] font-bold"
                    >
                      {f.q}
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-300",
                          isOpen
                            ? "rotate-45 bg-primary text-secondary dark:bg-secondary dark:text-ink"
                            : "bg-accent text-primary dark:text-secondary",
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
                        <p className="pb-[22px] pl-2 pr-14 text-base leading-relaxed text-muted-foreground">
                          {f.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Closing call styled as a ticket stub, gently tilting */}
        <Reveal className="mt-20 px-1 md:px-3">
          <div className="aan-tilt relative grid grid-cols-1 rounded-[28px] bg-secondary text-ink shadow-[0_40px_80px_rgba(0,0,0,0.18)] md:grid-cols-[minmax(0,1fr)_280px]">
            <span
              aria-hidden="true"
              className="absolute -top-3.5 right-[266px] hidden size-7 rounded-full bg-background md:block"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-3.5 right-[266px] hidden size-7 rounded-full bg-background md:block"
            />
            <div className="p-8 md:p-12">
              <div className="font-code text-xs tracking-[0.18em]">
                ADMIT ONE · YOUR EVENT
              </div>
              <p className="mt-3.5 text-display-lg">
                Your awards night
                <br />
                <em>starts here.</em>
              </p>
              <StartEventButton
                size="lg"
                className="mt-7 h-auto rounded-full bg-ink px-6 py-4 text-base font-bold text-white hover:bg-ink/90"
              >
                Start an event
                <ArrowRight className="size-4" />
              </StartEventButton>
            </div>
            <div className="flex flex-col items-center justify-center gap-3.5 border-t-2 border-dashed border-ink/30 px-8 py-10 text-center md:border-l-2 md:border-t-0">
              <span className="grid size-[130px] place-items-center rounded-[18px] bg-white">
                <QrCode className="size-[100px] text-ink" strokeWidth={1.5} />
              </span>
              <span className="font-code text-[13px] tracking-[0.1em]">
                AAN · {new Date().getFullYear()}
              </span>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
