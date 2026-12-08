import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import SiteNav from "@/components/layout/SiteNav";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: "Who we are and why we built Aims Achievers Network: the platform behind campus and industry awards nights in Ghana.",
  path: "/about",
});

const AboutLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div className="bg-background overflow-hidden h-screen">
      <SiteNav />
      <main className="h-full pb-24">{children}</main>
    </div>
  );
};

export default AboutLayout;