import { pageMetadata } from "@/lib/seo";
import React from 'react'
import EventsListing from "@/components/features/events/events-listing";
import {Metadata} from "next";

export const metadata: Metadata = pageMetadata({
  title: "Events",
  description:
    "Live and past awards nights in Ghana. Vote for a nominee with Mobile Money, card or USSD, buy QR tickets, or nominate someone.",
  path: "/events",
});

const Events = () => {
  return (
    <div id={"events"} className="feature">
      <EventsListing/>
    </div >
  )
}

export default Events