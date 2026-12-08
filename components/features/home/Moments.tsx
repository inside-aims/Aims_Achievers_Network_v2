"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useGallery } from "@/hooks/use-gallery";
import { cn } from "@/lib/utils";
import { Container, Section, SectionHeader } from "@/components/shared/section";


// Dot colour next to each name, by the kind of person quoted
const roleDot = (role: string) =>
  /organi[sz]er/i.test(role) ? "bg-secondary" : /winner|nominee/i.test(role) ? "bg-org" : "bg-vote";

const tileSize =
  "h-[200px] w-[250px] shrink-0 rounded-[18px] md:h-[270px] md:w-[360px]";

// Renders the row twice so the CSS marquee can loop seamlessly; the copy is hidden from screen readers
function Loop({
  children,
  className,
}: {
  children: (copy: number) => React.ReactNode;
  className: string;
}) {
  return (
    <div className={cn("flex w-max gap-4", className)}>
      <div className="flex gap-4">{children(0)}</div>
      <div className="flex gap-4" aria-hidden="true">
        {children(1)}
      </div>
    </div>
  );
}

export default function Moments() {
  // Photos and quotes both come from Convex: dev shows seed rows, prod shows the real ones
  const { photos, loading: photosLoading } = useGallery();
  const voices = useQuery(api.testimonials.listPublished);
  const loading = photosLoading || voices === undefined;
  const quotes = voices ?? [];
  const tiles = photos
    .map((p) => ({
      id: p.id,
      src: p.url?.[0],
      alt: p.description || p.eventName || "Event photo",
    }))
    .filter((p): p is { id: string; src: string; alt: string } =>
      Boolean(p.src),
    )
    .slice(0, 10);
  // Repeat a short gallery so the scrolling row always spans the screen without gaps
  const row = tiles.length
    ? Array.from(
        { length: Math.max(tiles.length, 8) },
        (_, i) => tiles[i % tiles.length],
      )
    : [];

  // Each row hides when its table is empty; with neither, the section stays out of the way
  if (!loading && tiles.length === 0 && quotes.length === 0) return null;

  return (
    <Section tone="cream" className="aan-marquee overflow-hidden">
      <Container>
        <SectionHeader
          align="center"
          title="Moments from the stage."
        >
          {tiles.length > 0 && (
            <Link
              href="/gallery"
              className="group inline-flex min-h-11 items-center gap-2 font-bold text-primary dark:text-secondary"
            >
              See the gallery
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </SectionHeader>
      </Container>

      <div className="mt-12 flex flex-col gap-4">
        {/* Loading: pulsing placeholders until the gallery arrives */}
        {loading && (
          <div aria-hidden="true" className="flex gap-4 overflow-hidden">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={cn(tileSize, "animate-pulse bg-foreground/10")}
              />
            ))}
          </div>
        )}
        {!loading && tiles.length > 0 && (
          <Loop className="aan-marquee-left">
            {(copy) =>
              row.map((t, i) => (
                <div
                  key={`${copy}-${i}-${t.id}`}
                  className={cn(tileSize, "relative overflow-hidden bg-navy")}
                >
                  <Image
                    fill
                    src={t.src}
                    alt={copy === 0 && i < tiles.length ? t.alt : ""}
                    sizes="360px"
                    className="object-cover"
                  />
                </div>
              ))
            }
          </Loop>
        )}

        {!loading && quotes.length > 0 && (
          <Loop className="aan-marquee-right">
            {(copy) =>
              quotes.map((v) => (
                <figure
                  key={`${copy}-${v.id}`}
                  className="m-0 w-[300px] shrink-0 rounded-[18px] border border-border bg-background p-[22px] md:w-[380px]"
                >
                  <blockquote className="font-display text-lg leading-snug md:text-xl">
                    &ldquo;{v.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-3.5 flex items-center gap-2.5 text-[13px] text-muted-foreground">
                    <span className={cn("size-2 shrink-0 rounded-full", roleDot(v.role))} />
                    <span>
                      {v.name} · {v.role}
                      {v.eventName && <>, {v.eventName}</>}
                    </span>
                  </figcaption>
                </figure>
              ))
            }
          </Loop>
        )}
      </div>
    </Section>
  );
}
