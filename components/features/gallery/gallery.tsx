"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { Container, Section } from "@/components/shared/section";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PhotoViewer from "@/components/features/gallery/photo-viewer";
import { useGallery } from "@/hooks/use-gallery";
import { cn } from "@/lib/utils";

export type Shot = {
  key: string;
  src: string;
  caption: string;
  category: string;
  photographer: string;
  featured: boolean;
};

export type Album = {
  id: string;
  name: string;
  university: string;
  date: string;
  lead: Shot;
  shots: Shot[];
};

const albumId = (name: string) => `album-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

const monthYear = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
};

const photoLabel = (n: number) => `${n} photo${n === 1 ? "" : "s"}`;

// A photo whose link is dead is reported up and dropped from the page
function Photo({ shot, sizes, className, onOpen, onBroken }: { shot: Shot; sizes: string; className?: string; onOpen: () => void; onBroken: (src: string) => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open photo: ${shot.caption}`}
      className={cn("group relative block overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
    >
      <Image src={shot.src} alt={shot.caption} fill sizes={sizes} className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" onError={() => onBroken(shot.src)} />
    </button>
  );
}

// One card per award night: lead photo, details, three thumbnails, and the full album on demand
function AlbumStory({
  album,
  expanded,
  onToggle,
  onOpen,
  onBroken,
}: {
  album: Album;
  expanded: boolean;
  onToggle: () => void;
  onOpen: (i: number) => void;
  onBroken: (src: string) => void;
}) {
  const leadIndex = album.shots.indexOf(album.lead);
  const thumbs = album.shots.filter((s) => s !== album.lead).slice(0, 3);
  const extra = album.shots.length - 1 - thumbs.length;

  return (
    <article id={album.id} className="scroll-mt-28 rounded-[28px] border border-border bg-background p-3 md:p-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Photo
          shot={album.lead}
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="aspect-[4/3] rounded-[20px] lg:aspect-auto lg:h-[380px]"
          onOpen={() => onOpen(leadIndex)}
          onBroken={onBroken}
        />
        <div className="flex flex-col px-2 pb-2 lg:px-3 lg:py-3">
          <p className="text-sm font-bold text-muted-foreground">
            {[album.university, monthYear(album.date), photoLabel(album.shots.length)].filter(Boolean).join(" · ")}
          </p>
          <h2 className="mt-1.5 font-display text-[30px] font-light leading-tight md:text-[36px]">{album.name}</h2>

          {thumbs.length > 0 && (
            <div className="mt-5 grid grid-cols-3 gap-2 lg:mt-auto lg:pt-5">
              {thumbs.map((s, i) => (
                <div key={s.key} className="relative">
                  <Photo shot={s} sizes="160px" className="aspect-square w-full rounded-xl" onOpen={() => onOpen(album.shots.indexOf(s))} onBroken={onBroken} />
                  {i === thumbs.length - 1 && extra > 0 && !expanded && (
                    <span className="pointer-events-none absolute inset-0 grid place-items-center rounded-xl bg-ink/60 text-lg font-extrabold text-white">
                      +{extra}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={album.shots.length > 4 ? onToggle : () => onOpen(leadIndex)}
            aria-expanded={album.shots.length > 4 ? expanded : undefined}
            className="mt-3.5 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary font-extrabold text-primary-foreground transition-colors hover:bg-primary/90 dark:bg-secondary dark:text-ink"
          >
            {album.shots.length > 4 ? (expanded ? "Show less" : "Open album") : "View photos"}
            {album.shots.length > 4 && <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-2 pt-3 sm:grid-cols-3 lg:grid-cols-5">
              {album.shots.map((s, i) => (
                <Photo key={s.key} shot={s} sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-square rounded-xl" onOpen={() => onOpen(i)} onBroken={onBroken} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

export default function Gallery() {
  const { photos, loading } = useGallery();
  const [open, setOpen] = useState<{ album: Album; index: number } | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [broken, setBroken] = useState<Set<string>>(() => new Set());
  const markBroken = (src: string) => setBroken((b) => (b.has(src) ? b : new Set(b).add(src)));

  // Each stored photo can hold several images; flatten them, then group by award night
  const albums = useMemo<Album[]>(() => {
    const map = new Map<string, Album>();
    for (const p of photos) {
      const name = p.eventName || "Other photos";
      let a = map.get(name);
      if (!a) {
        a = { id: albumId(name), name, university: p.university, date: p.uploadDate, lead: undefined as unknown as Shot, shots: [] };
        map.set(name, a);
      }
      if (p.uploadDate > a.date) a.date = p.uploadDate;
      p.url.forEach((src, i) =>
        !broken.has(src) &&
        a.shots.push({
          key: `${p.id}-${i}`,
          src,
          caption: p.description || p.category,
          category: p.category,
          photographer: p.photographer,
          featured: p.isFeatured && i === 0,
        }),
      );
    }
    return [...map.values()]
      .filter((a) => a.shots.length > 0)
      .map((a) => ({ ...a, lead: a.shots.find((s) => s.featured) ?? a.shots[0] }));
  }, [photos, broken]);

  const total = albums.reduce((n, a) => n + a.shots.length, 0);

  // Collage: the lead photo of up to four nights, featured ones first
  const collage = useMemo(() => {
    const leads = albums.map((a) => a.lead);
    const rest = albums.flatMap((a) => a.shots.filter((s) => s !== a.lead));
    return [...leads, ...rest].slice(0, 4);
  }, [albums]);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const showAlbum = (album: Album) => {
    setOpen(null);
    setExpanded((e) => ({ ...e, [album.id]: true }));
    setTimeout(() => scrollTo(album.id), 50);
  };

  return (
    <>
      {/* Header: text beside a photo collage */}
      <Section tone="card" spacing="none" className="pb-12 pt-12 md:pb-16 md:pt-16">
        <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <h1 className="text-display-lg">Gallery</h1>
            <p className="mt-4 max-w-md text-lead text-muted-foreground">
              Photos from award nights across campuses. Find your night, then find yourself.
            </p>
            {!loading && total > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">
                <b className="text-foreground">{total}</b> photos from <b className="text-foreground">{albums.length}</b> award night{albums.length === 1 ? "" : "s"}
              </p>
            )}
            <div className="mt-7 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => scrollTo("albums")}
                className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-extrabold text-primary-foreground transition-colors hover:bg-primary/90 dark:bg-secondary dark:text-ink"
              >
                See all photos
              </button>
              {albums.length > 1 && (
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border bg-background px-6 font-bold transition-colors hover:bg-accent">
                    Pick an event
                    <ChevronDown className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-64 rounded-2xl p-1.5">
                    {albums.map((a) => (
                      <DropdownMenuItem key={a.id} onSelect={() => scrollTo(a.id)} className="min-h-11 rounded-xl px-3">
                        <span className="flex-1 truncate font-semibold">{a.name}</span>
                        <span className="text-xs text-muted-foreground">{a.shots.length}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          <div className="grid h-[320px] grid-cols-3 grid-rows-2 gap-2.5 sm:h-[420px] lg:h-[480px] lg:gap-3">
            {loading
              ? [0, 1, 2, 3].map((i) => (
                  <div key={i} className={cn("animate-pulse rounded-[18px] bg-muted", (i === 0 || i === 2) && "row-span-2")} />
                ))
              : collage.map((s, i) => (
                  <div key={s.key} className={cn("relative overflow-hidden rounded-[18px] bg-muted", (i === 0 || i === 2) && "row-span-2")}>
                    <Image src={s.src} alt="" fill priority={i < 2} sizes="(min-width: 1024px) 20vw, 33vw" className="object-cover" onError={() => markBroken(s.src)} />
                  </div>
                ))}
          </div>
        </Container>
      </Section>

      {/* One story per award night */}
      <Section spacing="none" className="pb-20 pt-10 md:pb-24 md:pt-14">
        <Container id="albums" className="scroll-mt-28">
          {loading ? (
            <div className="grid gap-6">
              {[0, 1].map((i) => (
                <div key={i} className="h-[420px] animate-pulse rounded-[28px] bg-muted" />
              ))}
            </div>
          ) : albums.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-border px-6 py-16 text-center">
              <p className="text-title">No photos yet</p>
              <p className="mt-2 text-muted-foreground">Photos go up here after each award night.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:gap-7">
              {albums.map((a) => (
                <AlbumStory
                  key={a.id}
                  album={a}
                  expanded={Boolean(expanded[a.id])}
                  onToggle={() => setExpanded((e) => ({ ...e, [a.id]: !e[a.id] }))}
                  onOpen={(index) => setOpen({ album: a, index })}
                  onBroken={markBroken}
                />
              ))}
            </div>
          )}
        </Container>
      </Section>

      <PhotoViewer
        album={open?.album ?? null}
        index={open?.index ?? 0}
        onIndex={(index) => setOpen((o) => (o ? { ...o, index } : o))}
        onClose={() => setOpen(null)}
        onShowAlbum={showAlbum}
      />
    </>
  );
}
