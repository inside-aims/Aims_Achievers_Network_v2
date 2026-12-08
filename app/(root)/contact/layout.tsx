import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// The page itself is a client component, so its metadata lives here
export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Questions about voting, tickets or running your event? Get in touch with the Aims Achievers Network team.",
  path: "/contact",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
