import type { Metadata } from "next";
import { privatePage } from "@/lib/seo";

// The page itself is a client component, so its metadata lives here
export const metadata: Metadata = privatePage("Gate scanner");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
