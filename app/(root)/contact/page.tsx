import { Mail, MessageCircle, Smartphone } from "lucide-react";
import { Container, Section } from "@/components/shared/section";
import ContactForm from "@/components/features/contact/contact-form";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

const digits = (n: string) => n.replace(/[^\d]/g, "");

export default function ContactPage() {
  // The phone card only shows once a number is set in config
  const ways = [
    {
      icon: Mail,
      tint: "bg-accent text-primary dark:text-secondary",
      label: "Email us",
      value: site.email,
      href: `mailto:${site.email}`,
      note: "We reply within a working day",
    },
    ...(site.phone
      ? [
          {
            icon: MessageCircle,
            tint: "bg-vote-soft text-vote-strong",
            label: "Call or WhatsApp",
            value: site.phone,
            href: `https://wa.me/${digits(site.phone)}`,
            note: "Weekdays, during office hours",
          },
        ]
      : []),
    {
      icon: Smartphone,
      tint: "bg-ticket-soft text-ticket-strong",
      label: "Vote without data",
      value: `Dial ${site.ussd}`,
      href: null,
      note: "Any phone, any network",
    },
  ];

  return (
    <>
      {/* Header: three ways to reach us */}
      <Section tone="card" spacing="none" className="pb-12 pt-12 md:pb-16 md:pt-16">
        <Container>
          <h1 className="text-display-lg">Contact us</h1>
          <p className="mt-3 max-w-xl text-lead text-muted-foreground">
            Questions about voting, tickets or running your awards. A person on our team replies.
          </p>
          <ul className={cn("mt-8 grid gap-3.5", ways.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2")}>
            {ways.map((w) => {
              const body = (
                <>
                  <span className={cn("grid size-11 place-items-center rounded-2xl", w.tint)}>
                    <w.icon className="size-5" />
                  </span>
                  <span className="mt-4 block text-sm text-muted-foreground">{w.label}</span>
                  <span className="mt-0.5 block break-words text-lg font-extrabold">{w.value}</span>
                  <span className="mt-1 block text-[13px] text-muted-foreground">{w.note}</span>
                </>
              );
              return (
                <li key={w.label}>
                  {w.href ? (
                    <a
                      href={w.href}
                      target={w.href.startsWith("http") ? "_blank" : undefined}
                      rel={w.href.startsWith("http") ? "noreferrer" : undefined}
                      className="block h-full rounded-[22px] border border-border bg-background p-5 transition-colors hover:border-primary/40 md:p-6"
                    >
                      {body}
                    </a>
                  ) : (
                    <div className="h-full rounded-[22px] border border-border bg-background p-5 md:p-6">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Container>
      </Section>

      {/* The form */}
      <Section>
        <Container className="mx-auto max-w-3xl">
          <ContactForm />
        </Container>
      </Section>

      {/* Where we are */}
      <Section spacing="none" className="pb-16 md:pb-20">
        <Container>
          <div className="grid gap-8 rounded-[28px] bg-ink p-8 text-ink-foreground md:grid-cols-2 md:items-center md:p-10">
            <p className="font-display text-[30px] font-light leading-tight md:text-[40px]">
              Based in {site.location.split(",")[0]}, working across Ghana.
            </p>
            <dl className="grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-secondary">Email</dt>
                <dd className="mt-1.5 break-words">
                  <a href={`mailto:${site.email}`} className="text-white/85 hover:text-white hover:underline">
                    {site.email}
                  </a>
                </dd>
              </div>
              {site.phone ? (
                <div>
                  <dt className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-secondary">Phone</dt>
                  <dd className="mt-1.5">
                    <a href={`tel:+${digits(site.phone)}`} className="text-white/85 hover:text-white hover:underline">
                      {site.phone}
                    </a>
                  </dd>
                </div>
              ) : (
                <div>
                  <dt className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-secondary">On a basic phone</dt>
                  <dd className="mt-1.5 text-white/85">Dial {site.ussd} to vote</dd>
                </div>
              )}
            </dl>
          </div>
        </Container>
      </Section>
    </>
  );
}
