// One place for the public site's name, address and description (metadata, sitemap, JSON-LD).
// The address follows the environment: set NEXT_PUBLIC_SITE_URL per deployment
// (http://localhost:3000 in .env.local, the live domain in production).
const url = (process.env.NEXT_PUBLIC_SITE_URL || "https://aimsachievers.network").replace(/\/$/, "");

// Search engines are kept out of local and Vercel preview/development builds only,
// so a production deploy is never blocked by mistake
const isLocal = /localhost|127\.0\.0\.1/.test(url);
const isVercelNonProd = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

export const site = {
  name: "Aims Achievers Network",
  url,
  indexable: !isLocal && !isVercelNonProd,
  description:
    "Run your awards night in Ghana: take nominations, open paid voting on the web and USSD, and sell QR tickets. Fans pay with Mobile Money or card.",
  // Contact and channels: override per deployment in env, defaults are the live values
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@aimsachievers.network",
  ussd: process.env.NEXT_PUBLIC_USSD_CODE || "*928*322#",
  // Office phone (also used for WhatsApp); empty means it is not shown
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
  location: process.env.NEXT_PUBLIC_CONTACT_LOCATION || "Koforidua, Ghana",
  // Empty means the icon is not shown
  socials: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
    x: process.env.NEXT_PUBLIC_X_URL || "",
  },
} as const;
