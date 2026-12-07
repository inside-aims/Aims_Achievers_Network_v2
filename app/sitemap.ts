import type { MetadataRoute } from "next";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { site } from "@/lib/site";

// Rebuilt at most once an hour so new public events are picked up
export const revalidate = 3600;

const pages = ["", "/events", "/how-it-works", "/nominations", "/tickets", "/gallery", "/outlets", "/about", "/contact", "/become-partner"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = pages.map((path) => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency: path === "" || path === "/events" ? "daily" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  // Live and recently closed public events; the sitemap still works if Convex is unreachable
  let eventEntries: MetadataRoute.Sitemap = [];
  try {
    const events = await fetchQuery(api.events.listPublicWithCategories, {});
    eventEntries = events.map((e) => ({
      url: `${site.url}/events/${e.eventId}`,
      lastModified: now,
      changeFrequency: e.status === "live" ? "daily" : "monthly",
      priority: e.status === "live" ? 0.8 : 0.4,
    }));
  } catch {
    eventEntries = [];
  }

  return [...staticEntries, ...eventEntries];
}
