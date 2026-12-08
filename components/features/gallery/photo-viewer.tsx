"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, ExternalLink, Share2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Album } from "@/components/features/gallery/gallery";

type Props = {
  album: Album | null;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  onShowAlbum: (album: Album) => void;
};

const round = "grid size-11 shrink-0 place-items-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/20";

// Full-screen photo with a film strip of the album underneath
export default function PhotoViewer({ album, index, onIndex, onClose, onShowAlbum }: Props) {
  const [copied, setCopied] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const shots = album?.shots ?? [];
  const shot = shots[index];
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

  // Keep the current thumbnail in view
  useEffect(() => {
    stripRef.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index, album]);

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
          className="fixed inset-0 z-[70] flex flex-col bg-ink font-body text-white"
          data-lenis-prevent
        >
          {/* Top bar */}
          <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-4">
            <button type="button" onClick={() => onShowAlbum(album)} className="min-w-0 text-left text-sm hover:underline md:text-[15px]">
              <b className="block truncate sm:inline">{album.name}</b>
              <span className="text-white/60 sm:ml-2">
                {index + 1} / {count}
              </span>
            </button>
            <div className="flex gap-2">
              <a href={shot.src} target="_blank" rel="noreferrer" aria-label="Open full size" className={round}>
                <ExternalLink className="size-[18px]" />
              </a>
              <button type="button" onClick={share} aria-label={copied ? "Link copied" : "Share"} className={round}>
                {copied ? <Check className="size-[18px]" /> : <Share2 className="size-[18px]" />}
              </button>
              <button type="button" onClick={onClose} aria-label="Close" className={round}>
                <X className="size-5" />
              </button>
            </div>
          </div>

          {/* Photo */}
          <div className="relative min-h-0 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={shot.key}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                // Swipe left or right to move between photos
                drag={count > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.5}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60 || info.velocity.x < -400) go(1);
                  else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
                }}
                className="absolute inset-x-3 inset-y-0 cursor-grab touch-pan-y active:cursor-grabbing md:inset-x-20"
              >
                <Image src={shot.src} alt={shot.caption} fill sizes="100vw" draggable={false} className="pointer-events-none select-none object-contain" priority />
              </motion.div>
            </AnimatePresence>
            {count > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={cn(round, "absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 sm:grid md:left-5")}>
                  <ChevronLeft className="size-6" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className={cn(round, "absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 sm:grid md:right-5")}>
                  <ChevronRight className="size-6" />
                </button>
              </>
            )}
          </div>

          {/* Caption */}
          <div className="px-4 pt-3 text-center">
            <p className="text-[15px] font-semibold">{shot.caption}</p>
            <p className="mt-0.5 text-[13px] text-white/60">
              {[shot.category, shot.photographer && `Photo by ${shot.photographer}`].filter(Boolean).join(" · ")}
            </p>
          </div>

          {/* Film strip */}
          {count > 1 ? (
            <div ref={stripRef} className="flex gap-2 overflow-x-auto px-4 pb-5 pt-3 [scrollbar-width:none] md:justify-center [&::-webkit-scrollbar]:hidden md:px-6">
              {shots.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  data-i={i}
                  onClick={() => onIndex(i)}
                  aria-label={`Photo ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    "relative size-14 shrink-0 overflow-hidden rounded-[10px] transition-opacity md:size-[72px]",
                    i === index ? "outline outline-[3px] outline-offset-2 outline-secondary" : "opacity-50 hover:opacity-80",
                  )}
                >
                  <Image src={s.src} alt="" fill sizes="72px" className="object-cover" />
                </button>
              ))}
            </div>
          ) : (
            <div className="pb-5" />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
