import { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import TicketsView from "@/components/features/tickets/tickets-view";

export const metadata: Metadata = pageMetadata({
  title: "Find my ticket",
  description:
    "Lost your ticket? Look it up with the email, phone number or ticket code you used to buy it and get your QR code back.",
  path: "/tickets",
});

export default function TicketsPage() {
  return <TicketsView />;
}
