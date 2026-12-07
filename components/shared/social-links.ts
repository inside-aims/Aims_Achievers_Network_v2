import type { IconType } from "react-icons";
import { FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { site } from "@/lib/site";

// Social profiles with their library icons; URLs come from env (lib/site.ts) and unset ones are left out
export const socialLinks: { label: string; href: string; icon: IconType }[] = [
  { label: "Instagram", href: site.socials.instagram, icon: FaInstagram },
  { label: "X (Twitter)", href: site.socials.x, icon: FaXTwitter },
  { label: "LinkedIn", href: site.socials.linkedin, icon: FaLinkedinIn },
].filter((s) => s.href);
