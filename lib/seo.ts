import type { Metadata } from "next";
import { site } from "@/lib/site";

type PageMeta = {
  // Page name only; the layout's template adds " | Aims Achievers Network"
  title: string;
  description: string;
  // Path from the site root, e.g. "/events"
  path: string;
  // Share image; leave out to use the site card (app/opengraph-image.tsx)
  image?: { url: string; alt: string };
  // Private or one-off pages (tickets, payment callbacks, scanners) stay out of search
  noIndex?: boolean;
};

// Builds a page's metadata so the browser tab, Google result and social cards all agree.
// Social cards don't fall back to <title>, so og:title and twitter:title are set here too.
export function pageMetadata({ title, description, path, image, noIndex }: PageMeta): Metadata {
  const fullTitle = `${title} | ${site.name}`;
  // Always set explicitly: a page that defines openGraph replaces the parent's, image included
  const card = image ?? {
    url: "/opengraph-image",
    alt: `${site.name}: awards voting, nominations and tickets in Ghana`,
  };
  const images = [{ url: card.url, alt: card.alt, width: 1200, height: 630 }];

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: site.name,
      locale: "en_GH",
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: images.map((i) => i.url),
    },
    ...(noIndex && { robots: { index: false, follow: false } }),
  };
}

// Metadata for pages nobody should find through search or share as a card
export const privatePage = (title: string): Metadata => ({
  title,
  robots: { index: false, follow: false },
});
