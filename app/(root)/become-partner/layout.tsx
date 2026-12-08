import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// The page itself is a client component, so its metadata lives here
export const metadata: Metadata = pageMetadata({
  title: "Become a partner",
  description: "Partner with Aims Achievers Network to bring nominations, paid voting and QR ticketing to more awards nights in Ghana.",
  path: "/become-partner",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
