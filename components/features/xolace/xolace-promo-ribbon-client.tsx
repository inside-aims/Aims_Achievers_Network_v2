"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";

const WEBSITE = "https://www.xolaceinc.com/";
const IOS = "https://apps.apple.com/gh/app/xolace/id6761601429";
const ANDROID = "https://play.google.com/store/apps/details?id=com.xolaceincorg.xolace";

const DISMISS_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

// Xolace's own pastel gradient, from the tokens in globals.css
const XOLACE_GRADIENT = "linear-gradient(90deg, var(--xolace-peach), var(--xolace-pink), var(--xolace-sky))";

const XolacePromoRibbonClient = ({ version }: { version: string }) => {
  const [hidden, setHidden] = useState(false);

  // Resolve at click time: iOS → App Store, Android → Play, else → website.
  // The static href keeps the website as the no-JS / middle-click target.
  const openTarget = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const ua = navigator.userAgent || "";
    let url = WEBSITE;
    if (/iPhone|iPad|iPod/i.test(ua)) url = IOS;
    else if (/Android/i.test(ua)) url = ANDROID;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const dismiss = () => {
    document.cookie = `xolace_promo=${version}; path=/; max-age=${DISMISS_MAX_AGE}; samesite=lax`;
    setHidden(true);
  };

  if (hidden) return null;

  return (
    <div role="region" aria-label="A message from Xolace" className="relative overflow-hidden bg-muted font-body">
      {/* Soft wash and a hairline in Xolace colours, so the ribbon reads as theirs without shouting */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-[0.16]" style={{ backgroundImage: XOLACE_GRADIENT }} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px opacity-70" style={{ backgroundImage: XOLACE_GRADIENT }} />

      <a
        href={WEBSITE}
        onClick={openTarget}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative mx-auto flex max-w-[1440px] items-center justify-center gap-2.5 py-2 pl-4 pr-12 sm:gap-3 sm:pr-14 focus-visible:outline-none"
      >
        <Image
          src="/brand/partners/xolace-mark.png"
          alt=""
          aria-hidden
          width={93}
          height={112}
          className="h-7 w-auto shrink-0 drop-shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:-rotate-6 motion-reduce:transition-none"
        />

        <p className="min-w-0 truncate text-[13px] leading-snug text-foreground/80 sm:text-sm">
          <span className="font-semibold text-foreground">Xolace</span>
          <span aria-hidden className="mx-2 text-muted-foreground/60">·</span>
          <span className="hidden min-[400px]:inline sm:hidden">Had a heavy day? Write it out.</span>
          <span className="min-[400px]:hidden">Had a heavy day?</span>
          <span className="hidden sm:inline">
            Had a heavy day? Put it into words, see what keeps coming back, and know you&apos;re not alone.
          </span>
        </p>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-foreground/15 bg-background/70 px-3 py-1 text-xs font-semibold text-foreground shadow-xs backdrop-blur transition-colors group-hover:border-foreground/30 group-hover:bg-background group-focus-visible:ring-2 group-focus-visible:ring-ring">
          <span className="sm:hidden">Get it</span>
          <span className="hidden sm:inline">Get the app</span>
          <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
        </span>
      </a>

      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss Xolace message"
        className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-4"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
};

export default XolacePromoRibbonClient;
