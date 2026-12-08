import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// The page itself is a client component, so its metadata lives here
export const metadata: Metadata = pageMetadata({
  title: "How it works",
  description: "How voting, nominations and QR tickets work on Aims Achievers Network, for fans, guests and event organizers.",
  path: "/how-it-works",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
