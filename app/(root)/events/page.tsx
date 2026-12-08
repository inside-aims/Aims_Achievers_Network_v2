import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import EventsListing from "@/components/features/events/events-listing";

export const metadata: Metadata = pageMetadata({
  title: "Events",
  description:
    "Live and past awards nights in Ghana. Vote for a nominee with Mobile Money, card or USSD, buy QR tickets, or nominate someone.",
  path: "/events",
});

export default function EventsPage() {
  return (
    // The listing reads ?show= from the URL, which needs a Suspense boundary
    <Suspense>
      <EventsListing />
    </Suspense>
  );
}
