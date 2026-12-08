import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Public pages are crawlable; dashboards, sign-in, payment callbacks and the gate scanner are not
export default function robots(): MetadataRoute.Robots {
  // Dev, preview and staging copies stay out of search results
  if (!site.indexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/user/", "/admin/", "/api/", "/login", "/forgot-password", "/scan/", "/vote/callback", "/tickets/confirmation"],
    },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
