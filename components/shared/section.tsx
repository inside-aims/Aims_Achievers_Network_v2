import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Eyebrow, Reveal } from "./reveal";

// Page building blocks. Use these on every page so background, vertical rhythm,
// side padding, max width and heading sizes stay the same everywhere.

const tones = {
  background: "bg-background text-foreground",
  card: "bg-card text-foreground",
  cream: "bg-cream text-foreground",
  ink: "bg-ink text-ink-foreground",
  navy: "bg-navy text-navy-foreground",
} as const;

const spacings = {
  default: "py-20 md:py-24",
  compact: "py-14 md:py-16",
  none: "",
} as const;

type SectionProps = ComponentProps<"section"> & {
  tone?: keyof typeof tones;
  spacing?: keyof typeof spacings;
};

// Full-width band with a background tone and the standard top and bottom spacing
export function Section({
  tone = "background",
  spacing = "default",
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn("font-body", tones[tone], spacings[spacing], className)}
      {...props}
    />
  );
}

// Centres content, caps its width at 1440px and applies the standard side padding (.feature-no in globals.css)
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("feature-no", className)}
      {...props}
    />
  );
}

type SectionHeaderProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  // Shown beside the heading on wide screens (filters, a link), below it on phones
  action?: ReactNode;
  // Use "h1" when the header opens a page; sections below it stay "h2"
  as?: "h1" | "h2";
  // Extra content under the lead, such as a button
  children?: ReactNode;
  className?: string;
};

// Eyebrow, heading and lead with fixed sizes and gaps
export function SectionHeader({
  eyebrow,
  title,
  lead,
  align = "left",
  action,
  as: Heading = "h2",
  children,
  className,
}: SectionHeaderProps) {
  const centred = align === "center";
  return (
    <Reveal
      className={cn(
        action &&
          "flex flex-col justify-between gap-6 md:flex-row md:items-end",
        centred && "mx-auto max-w-[760px] text-center",
        className,
      )}
    >
      <div>
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <Heading className="text-display text-balance">{title}</Heading>
        {lead && (
          <p
            className={cn("mt-5 max-w-[560px] text-lead", centred && "mx-auto")}
          >
            {lead}
          </p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
      {action}
    </Reveal>
  );
}
