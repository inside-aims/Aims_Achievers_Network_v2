"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ExternalLink, Share2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Album, Shot } from "@/components/features/gallery/gallery";

type Props = {
  album: Album | null;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  onShowAlbum: (album: Album) => void;
};

const round = "grid size-11 place-items-center rounded-full transition-colors";

// Full-screen photo on the left, details on the right; stacks on phones
export default function PhotoViewer({ album, index, onIndex, onClose, onShowAlbum }: Props) {
  const [copied, setCopied] = useState(false);
  const shots = album?.shots ?? [];
  const shot: Shot | undefined = shots[index];
  const count = shots.length;

  const go = (step: number) => count && onIndex((index + step + count) % count);

  useEffect(() => {
    if (!album) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  });

  const share = async () => {
    if (!shot) return;
    const data = { title: album?.name, text: shot.caption, url: window.location.href };
    if (navigator.share) {
      await navigator.share(data).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {album && shot && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${album.name}, photo ${index + 1} of ${count}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] grid font-body grid-rows-[minmax(0,1fr)_auto] bg-ink lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-1"
          data-lenis-prevent
        >
          {/* Photo */}
          <div className="relative min-h-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={shot.key}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-4 md:inset-8"
              >
                <Image src={shot.src} alt={shot.caption} fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-contain" priority />
              </motion.div>
            </AnimatePresence>

            <button type="button" onClick={onClose} aria-label="Close" className={cn(round, "absolute right-3 top-3 bg-white/12 text-white hover:bg-white/20 lg:hidden")}>
              <X className="size-5" />
            </button>
            {count > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={cn(round, "absolute left-3 top-1/2 size-12 -translate-y-1/2 bg-white/12 text-white hover:bg-white/20 md:left-5")}>
                  <ChevronLeft className="size-6" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className={cn(round, "absolute right-3 top-1/2 size-12 -translate-y-1/2 bg-white/12 text-white hover:bg-white/20 md:right-5")}>
                  <ChevronRight className="size-6" />
                </button>
              </>
            )}
          </div>

          {/* Details */}
          <aside className="flex flex-col gap-4 rounded-t-[28px] bg-background p-5 text-foreground md:p-7 lg:rounded-none">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {index + 1} of {count}
              </span>
              <button type="button" onClick={onClose} aria-label="Close" className={cn(round, "hidden bg-muted hover:bg-accent lg:grid")}>
                <X className="size-5" />
              </button>
            </div>

            <div>
              <p className="text-xl font-extrabold leading-snug md:text-[22px]">{shot.caption}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {[shot.category, shot.photographer && `Photo by ${shot.photographer}`].filter(Boolean).join(" · ")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onShowAlbum(album)}
              className="flex items-center gap-3 rounded-[18px] bg-card p-3 text-left transition-colors hover:bg-accent"
            >
              <span className="relative size-13 shrink-0 overflow-hidden rounded-xl">
                <Image src={album.lead.src} alt="" fill sizes="52px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-extrabold">{album.name}</span>
                <span className="text-[13px] text-muted-foreground">
                  {[album.university, count > 1 && `See all ${count} photos`].filter(Boolean).join(" · ")}
                </span>
              </span>
            </button>

            <div className="mt-auto grid grid-cols-2 gap-2">
              <a
                href={shot.src}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary font-extrabold text-primary-foreground transition-colors hover:bg-primary/90 dark:bg-secondary dark:text-ink"
              >
                <ExternalLink className="size-4" />
                Full size
              </a>
              <button
                type="button"
                onClick={share}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border font-bold transition-colors hover:bg-accent"
              >
                <Share2 className="size-4" />
                {copied ? "Link copied" : "Share"}
              </button>
            </div>
          </aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
