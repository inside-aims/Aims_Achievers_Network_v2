"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import { useLenis } from "lenis/react";
import {
  ArrowRight,
  ChevronDown,
  Moon,
  ScanLine,
  Sun,
  Ticket,
  UserPlus,
  Vote,
  X,
} from "lucide-react";
import StartEventButton from "@/components/shared/start-event-button";
import { cn } from "@/lib/utils";
import { LogoLockup } from "@/components/shared/LogoMark";
import { site } from "@/lib/site";
import { centreOf, revealTheme } from "@/lib/theme-transition";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN = [0.7, 0, 0.84, 0] as const;
const EASE_DROP = [0.22, 1, 0.36, 1] as const;

const eventLinks = [
  {
    title: "Vote",
    body: "Back a nominee in a live event",
    href: "/events?show=vote",
    icon: Vote,
    chip: "bg-vote-soft text-vote-strong",
  },
  {
    title: "Buy tickets",
    body: "QR e-tickets for award nights",
    href: "/events?show=tickets",
    icon: Ticket,
    chip: "bg-ticket-soft text-ticket-strong",
  },
  {
    title: "Nominate",
    body: "Put someone forward",
    href: "/nominations",
    icon: UserPlus,
    chip: "bg-org-soft text-org-strong",
  },
  {
    title: "Find my ticket",
    body: "Look up by email, phone or code",
    href: "/tickets",
    icon: ScanLine,
    chip: "bg-secondary text-ink",
  },
];

const desktopLinks = [
  { title: "How it works", href: "/how-it-works" },
  { title: "Gallery", href: "/gallery" },
  { title: "Outlets", href: "/outlets" },
  { title: "Contact", href: "/contact" },
];

// Phone drawer: Events expands into eventLinks, the rest navigate directly
const mobileLinks = desktopLinks;

function Logo({ dark }: { dark: boolean }) {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center gap-2.5 font-body"
      aria-label="Aims Achievers Network home"
    >
      <LogoLockup onDark={dark} />
    </Link>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // False during SSR and hydration, true afterwards; avoids a theme icon mismatch
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={(e) => revealTheme(setTheme, isDark ? "light" : "dark", centreOf(e.currentTarget))}
      aria-label="Switch between light and dark theme"
      className={cn(
        "group grid size-11 place-items-center rounded-full transition-colors",
        className,
      )}
    >
      {isDark ? (
        <Sun className="size-[18px] transition-transform duration-500 group-hover:rotate-45" />
      ) : (
        <Moon className="size-[18px] transition-transform duration-500 group-hover:-rotate-12" />
      )}
    </button>
  );
}

// tone "dark" = sits over a dark hero (light text); "light" = over a light hero
export default function SiteNav({ tone = "light" }: { tone?: "light" | "dark" }) {
  const pathname = usePathname();
  const lenis = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const dropRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // A short delay before closing lets the pointer cross small gaps without the panel flickering
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setDropOpen(false), 140);
  };

  // Once the page scrolls the bar turns footer navy, so its items switch to the light-on-dark set
  const dark = tone === "dark" || menuOpen || scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus whenever the route changes (state adjusted during render, not in an effect)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setDropOpen(false);
    setEventsOpen(false);
  }

  // Lock page scroll (including Lenis smooth scroll) while the phone menu is open
  useEffect(() => {
    if (menuOpen) {
      lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setDropOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const linkTone = dark
    ? "text-white/80 hover:bg-white/10 hover:text-white"
    : "text-foreground/75 hover:bg-accent hover:text-foreground";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 font-body transition-[background-color,border-color,backdrop-filter] duration-300",
          "border-b",
          scrolled && !menuOpen
            ? "border-white/10 bg-ink shadow-lg shadow-black/10"
            : "border-transparent bg-transparent",
          dark ? "text-white" : "text-foreground",
        )}
      >
        <div className="feature-no flex h-14 items-center justify-between gap-6 md:h-[72px]">
          <Logo dark={dark} />

          {/* Desktop links sit in one pill; the Events panel opens on hover (or click/keyboard)
              and is anchored under the pill's left edge, matching its width */}
          <nav
            ref={dropRef}
            aria-label="Main"
            className="hidden flex-1 justify-center lg:flex"
            onMouseLeave={scheduleClose}
            onMouseEnter={cancelClose}
          >
            <div className="relative">
              <ul
                className={cn(
                  "flex items-center gap-0.5 rounded-full border p-1 transition-colors duration-300",
                  dark ? "border-white/12 bg-white/[0.04]" : "border-border bg-background/60",
                )}
              >
                <li>
                  <button
                    type="button"
                    aria-expanded={dropOpen}
                    aria-controls="events-menu"
                    onMouseEnter={() => setDropOpen(true)}
                    onFocus={() => setDropOpen(true)}
                    onClick={() => setDropOpen((v) => !v)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-medium transition-colors",
                      linkTone,
                      dropOpen && (dark ? "bg-white/12 text-white" : "bg-accent text-foreground"),
                    )}
                  >
                    Events
                    <ChevronDown
                      className={cn("size-3.5 transition-transform duration-300", dropOpen && "rotate-180")}
                    />
                  </button>
                </li>
                {desktopLinks.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onMouseEnter={() => setDropOpen(false)}
                      onFocus={() => setDropOpen(false)}
                      aria-current={pathname === l.href ? "page" : undefined}
                      className={cn(
                        "inline-flex rounded-full px-4 py-2 text-[15px] font-medium transition-colors",
                        linkTone,
                        pathname === l.href && (dark ? "bg-white/12 text-white" : "bg-accent text-foreground"),
                      )}
                    >
                      {l.title}
                    </Link>
                  </li>
                ))}
              </ul>

              <AnimatePresence>
                {dropOpen && (
                  <motion.div
                    id="events-menu"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: EASE_DROP }}
                    style={{ transformOrigin: "top left" }}
                    className={cn(
                      // pt-2 is an invisible bridge so the pointer can travel from the pill to the panel
                      "absolute left-0 top-full z-10 w-full min-w-[520px] pt-2",
                    )}
                  >
                    <div
                      className={cn(
                        // Same surface as the header bar so the panel reads as part of it
                        "rounded-[18px] border p-2 shadow-2xl",
                        dark
                          ? "border-white/10 bg-ink text-white shadow-black/30"
                          : "border-border bg-background text-foreground",
                      )}
                    >
                      <div className="grid grid-cols-2 gap-0.5">
                        {eventLinks.map((l) => (
                          <Link
                            key={l.title}
                            href={l.href}
                            className={cn(
                              "group flex items-center gap-3 rounded-xl px-3.5 py-3 transition-colors",
                              dark ? "hover:bg-white/8" : "hover:bg-accent",
                            )}
                          >
                            <l.icon
                              className={cn("size-[18px] shrink-0", dark ? "text-white/60" : "text-muted-foreground")}
                              strokeWidth={1.8}
                            />
                            <span className="min-w-0">
                              <span className="block text-[15px] font-semibold">{l.title}</span>
                              <span className={cn("block truncate text-[13px]", dark ? "text-white/55" : "text-muted-foreground")}>
                                {l.body}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                      <Link
                        href="/events"
                        className={cn(
                          "mt-1 flex items-center justify-between rounded-xl border-t px-3.5 pb-2.5 pt-3 text-[14px] font-bold transition-colors",
                          dark ? "border-white/10 text-secondary hover:bg-white/8" : "border-border text-primary hover:bg-accent dark:text-secondary",
                        )}
                      >
                        All live &amp; upcoming events
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle className={cn("hidden lg:grid", linkTone)} />
            <StartEventButton
              size="default"
              className={cn(
                "ml-1.5 hidden h-auto rounded-full px-5 py-2.5 text-[15px] font-bold lg:inline-flex",
                dark
                  ? "bg-secondary text-ink hover:bg-secondary/90"
                  : "bg-primary text-primary-foreground hover:bg-primary/90",
              )}
            >
              Start an event
            </StartEventButton>
            <button
              type="button"
              onClick={() => {
                setEventsOpen(false);
                setMenuOpen(true);
              }}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className={cn(
                "grid size-11 place-items-center rounded-full lg:hidden",
                dark ? "bg-white/10" : "bg-accent",
              )}
            >
              <span aria-hidden="true" className="flex w-4 flex-col items-start gap-1.5">
                <span className="h-0.5 w-4 rounded-full bg-current" />
                <span className="h-0.5 w-2.5 rounded-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ y: "-100%" }}
            animate={{ y: 0, transition: { duration: 0.7, ease: EASE_OUT } }}
            exit={{ y: "-100%", transition: { duration: 0.5, ease: EASE_IN, delay: 0.1 } }}
            className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-ink font-body text-ink-foreground lg:hidden"
          >
            <div className="feature-no flex h-14 shrink-0 items-center justify-between">
              <Logo dark />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-full bg-white/10"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav aria-label="Main" className="feature-no flex flex-1 flex-col overflow-y-auto pt-6 pb-8">
              {/* Events: expands in place to show its sub-options */}
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT, delay: 0.3 } }}
                exit={{ opacity: 0, y: 12, transition: { duration: 0.2, ease: EASE_IN } }}
                className="border-b border-white/10"
              >
                <button
                  type="button"
                  aria-expanded={eventsOpen}
                  aria-controls="mobile-events"
                  onClick={() => setEventsOpen((v) => !v)}
                  className="flex w-full items-center justify-between py-3.5 text-left"
                >
                  <span className="flex items-baseline gap-3.5">
                    <span className="font-code text-[11px] text-secondary">01</span>
                    <span className="font-display text-[30px] leading-tight tracking-tight">Events</span>
                  </span>
                  <span
                    className={cn(
                      "grid size-10 place-items-center rounded-full transition-colors duration-300",
                      eventsOpen ? "bg-secondary text-ink" : "bg-white/10",
                    )}
                  >
                    <ChevronDown
                      className={cn("size-5 transition-transform duration-300", eventsOpen && "rotate-180")}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {eventsOpen && (
                    <motion.div
                      id="mobile-events"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <ul className="flex flex-col gap-1 pb-4 pl-7">
                        {eventLinks.map((l, i) => (
                          <motion.li
                            key={l.title}
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE_OUT, delay: 0.05 + i * 0.05 } }}
                          >
                            <Link
                              href={l.href}
                              onClick={() => setMenuOpen(false)}
                              className="group flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-white/10"
                            >
                              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", l.chip)}>
                                <l.icon className="size-4" />
                              </span>
                              <span className="flex-1">
                                <span className="block text-[15px] font-bold">{l.title}</span>
                                <span className="text-[13px] text-white/70">{l.body}</span>
                              </span>
                              <ArrowRight className="size-4 text-white/60 transition-transform group-hover:translate-x-1" />
                            </Link>
                          </motion.li>
                        ))}
                        <li>
                          <Link
                            href="/events"
                            onClick={() => setMenuOpen(false)}
                            className="group mt-1 flex items-center justify-between rounded-2xl bg-white/10 p-3.5 text-[15px] font-bold text-secondary"
                          >
                            All live &amp; upcoming events
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                          </Link>
                        </li>
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {mobileLinks.map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT, delay: 0.36 + i * 0.06 } }}
                  exit={{ opacity: 0, y: 12, transition: { duration: 0.2, ease: EASE_IN } }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className="group flex items-center justify-between border-b border-white/10 py-3.5"
                  >
                    <span className="flex items-baseline gap-3.5">
                      <span className="font-code text-[11px] text-secondary">
                        {String(i + 2).padStart(2, "0")}
                      </span>
                      <span className="font-display text-[30px] leading-tight tracking-tight">{l.title}</span>
                    </span>
                    <span className="grid size-10 place-items-center rounded-full bg-white/10 transition-colors group-hover:bg-secondary group-hover:text-ink">
                      <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT, delay: 0.36 + mobileLinks.length * 0.06 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                className="mt-7"
              >
                <StartEventButton
                  size="lg"
                  className="h-auto w-full rounded-full bg-secondary py-4 text-base font-bold text-ink hover:bg-secondary/90"
                >
                  Start an event <ArrowRight className="size-4" />
                </StartEventButton>
                <div className="mt-4 flex items-center justify-between text-[13px] text-white/65">
                  <a href={`mailto:${site.email}`} className="hover:text-white">
                    {site.email}
                  </a>
                  <ThemeToggle className="hover:bg-white/10" />
                </div>
              </motion.div>
            </nav>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[560px] left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full border border-secondary/35 shadow-[0_0_0_40px_color-mix(in_oklch,var(--secondary)_4%,transparent),0_0_0_80px_color-mix(in_oklch,var(--secondary)_3%,transparent)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
