import type { Metadata } from "next";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import CategoryNominees from "@/components/features/events/category-nominees";
import { eventStatus } from "@/lib/event-share";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

interface Props {
  params: Promise<{ eventId: string; categoryId: string }>;
}

// Shared category links ("vote for me in Best Student Leader") get their own title and the event's card
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { eventId, categoryId } = await params;
  const path = `/events/${eventId}/${categoryId}`;
  const event = await fetchQuery(api.share.eventPreview, { slug: eventId, categoryCode: categoryId }).catch(() => null);
  if (!event) return pageMetadata({ title: "Vote", description: site.description, path });

  const category = event.categoryName ?? "this category";
  return pageMetadata({
    title: `${category} · ${event.title}`,
    description: `See the nominees for ${category} at ${event.title} and vote with Mobile Money or card, or dial ${site.ussd}. ${eventStatus(event)}.`,
    path,
    image: { url: `/og/event/${event.slug}`, alt: `${event.title} on ${site.name}` },
  });
}

export default async function EventCategoryNomineesPage({ params }: Props) {
  const { eventId, categoryId } = await params;

  return (
    <div className="feature">
      <CategoryNominees eventId={eventId} categoryId={categoryId} />
    </div>
  );
}
