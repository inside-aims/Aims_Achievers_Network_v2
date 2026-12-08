"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Banknote, QrCode, Smartphone, Wallet } from "lucide-react";
import StartEventButton from "@/components/shared/start-event-button";
import { Iphone } from "@/components/ui/iphone";
import { EASE_OUT } from "@/components/shared/reveal";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: EASE_OUT, delay },
});

// Concrete facts an organizer checks first, all backed by the product
const trust = [
  { icon: Wallet, label: "Mobile Money and card" },
  { icon: Smartphone, label: "USSD for basic phones" },
  { icon: Banknote, label: "Payouts to MoMo or bank" },
];

// Illustrative product preview (sample nominee and ticket, not live data)
function ProductPreview() {
  return (
    <div className="relative mx-auto h-[460px] w-full max-w-[560px] sm:h-[560px]">
      <div className="absolute inset-x-5 inset-y-8 rounded-[32px] bg-navy sm:left-14" />

      {/* Device frame with a screenshot inside; swap the images in public/screens for real app captures */}
      <div
        role="img"
        aria-label="Voting screen: nominee Ama Owusu with vote amounts and a Pay and vote button"
        className="aan-float absolute left-1/2 top-0 w-[220px] -translate-x-1/2 drop-shadow-2xl sm:left-[110px] sm:w-[270px] sm:translate-x-0"
      >
        <Iphone src="/screens/vote-light.jpg" className="dark:hidden" />
        <Iphone
          src="/screens/vote-dark.jpg"
          className="hidden dark:inline-block"
        />
      </div>

      <div
        className="aan-float absolute bottom-6 right-0 hidden w-[230px] overflow-hidden rounded-[18px] bg-background shadow-2xl sm:block"
        style={{ animationDelay: "-3s" }}
      >
        <div className="bg-secondary px-4 py-3.5 text-ink">
          <div className="font-code text-[10px] tracking-[0.12em]">
            ADMIT ONE · VIP
          </div>
          <div className="mt-1 font-display text-xl font-semibold">
            Gala Night
          </div>
        </div>
        <div className="flex items-center gap-3 border-t-2 border-dashed border-border px-4 py-3.5">
          <QrCode className="size-12 shrink-0" strokeWidth={1.6} />
          <div className="text-xs text-muted-foreground">
            Scan once at the gate
            <br />
            <b className="text-foreground">Valid · VIP</b>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="-mt-14 overflow-hidden bg-background pt-14 font-body text-foreground md:-mt-[72px] md:pt-[72px]">
      <div className="feature-no grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.15fr_1fr] lg:pb-20">
        <div>
          <motion.div {...rise(0)} className="text-eyebrow text-ticket-strong">
            For awards nights in Ghana
          </motion.div>
          <motion.h1 {...rise(0.1)} className="mt-5 text-display-xl">
            From nomination to{" "}
            <span className="bg-[linear-gradient(transparent_62%,var(--secondary)_62%,var(--secondary)_92%,transparent_92%)] italic text-primary dark:bg-none dark:text-secondary">
              the final envelope.
            </span>
          </motion.h1>
          <motion.p {...rise(0.2)} className="mt-6 max-w-[500px] text-lead">
            Take nominations, run paid voting on the web and USSD, and sell QR
            tickets for the ceremony. Fans pay with Mobile Money or card, and
            the money comes to you.
          </motion.p>
          <motion.div
            {...rise(0.3)}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
          >
            <StartEventButton
              size="lg"
              className="h-auto rounded-full bg-primary px-6 py-4 text-base font-bold text-primary-foreground hover:bg-primary/90"
            >
              Start your event
            </StartEventButton>
            <Link
              href="/events"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full border border-border bg-background px-6 py-4 font-semibold transition-colors hover:bg-accent"
            >
              See live events
              <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
          <motion.div
            {...rise(0.4)}
            className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground"
          >
            {trust.map((t) => (
              <span key={t.label} className="flex items-center gap-2">
                <t.icon className="size-[18px] text-primary dark:text-secondary" />
                {t.label}
              </span>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.25 }}
        >
          <ProductPreview />
        </motion.div>
      </div>
    </section>
  );
}
