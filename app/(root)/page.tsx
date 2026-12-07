import type { Metadata } from "next";
import Hero from "@/components/features/home/Hero";
import LiveEvents from "@/components/features/home/LiveEvents";
import VotingSteps from "@/components/features/home/VotingSteps";
import TicketFlow from "@/components/features/home/TicketFlow";
import OrganizerTabs from "@/components/features/home/OrganizerTabs";
import Moments from "@/components/features/home/Moments";
import FaqClose from "@/components/features/home/FaqClose";
import Totals from "@/components/features/home/Totals";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Awards voting, nominations and tickets in Ghana",
    description: site.description,
    path: "/",
  }),
  // The home page shows the brand name alone, not "<page> | <brand>"
  title: { absolute: `${site.name}: awards voting, nominations and tickets in Ghana` },
};

// Structured data so search engines know who runs the site and what it is
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      url: site.url,
      logo: {
        "@type": "ImageObject",
        url: `${site.url}/brand/logo-512.png`,
        width: 512,
        height: 512,
      },
      email: site.email,
      areaServed: "GH",
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      // Google shows this as the site name above the result
      name: site.name,
      alternateName: ["AAN", "Aims Achievers"],
      url: site.url,
      publisher: { "@id": `${site.url}/#organization` },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // Static object defined above, no user input
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <Totals />
      <LiveEvents />
      <OrganizerTabs />
      <VotingSteps />
      <TicketFlow />
      <Moments />
      <FaqClose />
    </>
  );
}
