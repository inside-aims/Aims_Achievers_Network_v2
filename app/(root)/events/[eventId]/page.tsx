import type { Metadata } from "next";
import { cache } from "react";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import EventCategories from "@/components/features/events/event-categories";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { eventSummary } from "@/lib/event-share";

interface Props {
  params: Promise<{ eventId: string }>;
}

// One fetch per request, shared by generateMetadata and the page
const getPreview = cache(async (slug: string) => {
  try {
    return await fetchQuery(api.share.eventPreview, { slug });
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { eventId } = await params;
  const event = await getPreview(eventId);
  if (!event) return pageMetadata({ title: "Event", description: site.description, path: `/events/${eventId}` });

  return pageMetadata({
    title: event.title,
    description: eventSummary(event),
    path: `/events/${event.slug}`,
    image: { url: `/og/event/${event.slug}`, alt: `${event.title} on ${site.name}` },
  });
}

export default async function EventCategoriesPage({ params }: Props) {
  const { eventId } = await params;
  const event = await getPreview(eventId);

  // Event data for search engines: name, dates, place, image, organiser and ticket price
  const jsonLd = event && {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: eventSummary(event),
    url: `${site.url}/events/${event.slug}`,
    ...(event.image && { image: [event.image] }),
    ...(event.startsAt && { startDate: new Date(event.startsAt).toISOString() }),
    ...(event.endsAt && { endDate: new Date(event.endsAt).toISOString() }),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    ...((event.location || event.institution) && {
      location: {
        "@type": "Place",
        name: event.institution || event.location,
        address: { "@type": "PostalAddress", streetAddress: event.location || event.institution, addressCountry: "GH" },
      },
    }),
    organizer: { "@type": "Organization", name: site.name, url: site.url },
    ...(event.minTicketPricePesewas !== null && {
      offers: {
        "@type": "Offer",
        url: `${site.url}/events/${event.slug}`,
        price: (event.minTicketPricePesewas / 100).toFixed(2),
        priceCurrency: "GHS",
        availability: "https://schema.org/InStock",
      },
    }),
  };

  return (
    <div id={"eventCategories"} className="feature">
      {jsonLd && (
        <script
          type="application/ld+json"
          // Built from our own event record above
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <EventCategories eventId={eventId} />
    </div>
  );
}
