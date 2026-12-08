import Link from "next/link";
import { LogoLockup } from "@/components/shared/LogoMark";
import { Mail, MapPin } from "lucide-react";
import { site } from "@/lib/site";
import { socialLinks } from "@/components/shared/social-links";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Events", href: "/events" },
      { label: "Nominate", href: "/nominations" },
      { label: "Find my ticket", href: "/tickets" },
      { label: "Gallery", href: "/gallery" },
    ],
  },
  {
    title: "Organizers",
    links: [
      { label: "How it works", href: "/how-it-works" },
      { label: "Become a partner", href: "/become-partner" },
      { label: "Outlets", href: "/outlets" },
      { label: "Organizer login", href: "/login" },
    ],
  },
];

const linkClass = "text-white/85 transition-colors hover:text-secondary";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink pb-8 pt-20 font-body text-ink-foreground">
      <div className="feature-no">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2.5">
              <LogoLockup onDark size="lg" />
            </Link>
            <p className="mt-[18px] max-w-[340px] text-[15px] leading-relaxed text-white/75">
              Ghana&apos;s platform for award nights: nominations, paid voting by web and USSD, and QR e-tickets.
            </p>
            {/* Social links come from env (lib/site.ts); an icon only shows once its URL is set */}
            {socialLinks.length > 0 && (
              <div className="mt-[22px] flex gap-2.5">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid size-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                  >
                    <s.icon className="size-[18px]" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-code text-xs uppercase tracking-[0.14em] text-secondary">{col.title}</h2>
              <ul className="mt-4 flex flex-col gap-3 text-[15px]">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="font-code text-xs uppercase tracking-[0.14em] text-secondary">Contact</h2>
            <ul className="mt-4 flex flex-col gap-3 text-[15px]">
              <li>
                <a href={`mailto:${site.email}`} className={`flex items-center gap-2 ${linkClass}`}>
                  <Mail className="size-4 shrink-0" />
                  {site.email}
                </a>
              </li>
              <li>
                <Link href="/contact" className={linkClass}>
                  Contact page
                </Link>
              </li>
              <li className="flex items-center gap-2 text-white/85">
                <MapPin className="size-4 shrink-0" />
                Ghana
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3.5 border-t border-white/14 pt-[22px] text-[13px] text-white/65 md:flex-row">
          <span>© {year} Aims Achievers Network. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
