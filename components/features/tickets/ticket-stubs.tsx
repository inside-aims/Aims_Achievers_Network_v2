"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { EventTicketInfo, TicketType } from "./index";

type Props = {
  ticketInfo: EventTicketInfo;
  onSelectType: (type: TicketType) => void;
  // Background of the section the stubs sit on, so the punched notches match it
  notchClass?: string;
};

const priceLabel = (p: number) => (p === 0 ? "Free" : `GH₵ ${(p / 100).toLocaleString("en-GH", { maximumFractionDigits: 2 })}`);

// Ticket types as tear-off stubs, side by side; the middle-priced one is highlighted
export default function TicketStubs({ ticketInfo, onSelectType, notchClass = "bg-card" }: Props) {
  // Ticket sales stay open through the whole event day
  const eventEnd = new Date(`${ticketInfo.eventDate}T23:59:59`).getTime();
  const ended = Number.isFinite(eventEnd) && eventEnd < new Date().getTime();

  const byPrice = [...ticketInfo.ticketTypes].sort((a, b) => a.pricePesewas - b.pricePesewas);
  const featuredId = byPrice.length > 1 ? byPrice[Math.floor(byPrice.length / 2)].id : null;
  const cols = Math.min(ticketInfo.ticketTypes.length, 3);

  return (
    <div>
      <div className={cn("grid grid-cols-1 gap-5", cols >= 2 && "md:grid-cols-2", cols >= 3 && "lg:grid-cols-3")}>
        {ticketInfo.ticketTypes.map((t) => {
          const unlimited = t.quantityTotal === -1;
          const remaining = unlimited ? null : t.quantityTotal - t.quantitySold;
          const soldOut = remaining !== null && remaining <= 0;
          const low = remaining !== null && remaining > 0 && remaining <= 20;
          const disabled = ended || soldOut;
          const featured = t.id === featuredId && !disabled;
          const tag = ended ? "Sales ended" : soldOut ? "Sold out" : low ? `Only ${remaining} left` : t.pricePesewas === 0 ? "Free entry" : "Ticket";

          return (
            <div
              key={t.id}
              className={cn(
                "flex flex-col overflow-hidden rounded-[22px] shadow-[0_14px_30px_rgba(11,26,51,0.08)] transition-transform duration-500",
                featured ? "bg-navy text-navy-foreground" : "border border-border bg-background",
                disabled ? "opacity-60" : "hover:-translate-y-1",
              )}
            >
              <div className="p-[26px] pb-[22px]">
                <div className={cn("font-code text-[11px] uppercase tracking-[0.16em]", featured ? "text-secondary" : "text-muted-foreground")}>{tag}</div>
                <h3 className="mt-2.5 text-[22px] font-extrabold leading-tight">{t.name}</h3>
                {t.description && (
                  <p className={cn("mt-1.5 text-sm leading-relaxed", featured ? "text-white/75" : "text-muted-foreground")}>{t.description}</p>
                )}
              </div>

              {/* Perforation with punched notches */}
              <div className={cn("relative mx-[18px] border-t-2 border-dashed", featured ? "border-white/30" : "border-border")}>
                <span aria-hidden className={cn("absolute -left-[30px] -top-3 size-[22px] rounded-full", notchClass)} />
                <span aria-hidden className={cn("absolute -right-[30px] -top-3 size-[22px] rounded-full", notchClass)} />
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 p-[26px] pt-[22px]">
                <span className="font-display text-[34px] leading-none tracking-tight">{priceLabel(t.pricePesewas)}</span>
                <button
                  type="button"
                  onClick={() => onSelectType(t)}
                  disabled={disabled}
                  className={cn(
                    "inline-flex min-h-[46px] items-center rounded-full px-5 font-extrabold transition-colors disabled:cursor-not-allowed",
                    featured
                      ? "bg-secondary text-ink hover:bg-secondary/90"
                      : "bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-secondary dark:text-ink",
                  )}
                >
                  {ended ? "Ended" : soldOut ? "Sold out" : t.pricePesewas === 0 ? "Get it" : "Buy"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-7 text-center text-sm text-muted-foreground">
        Already bought one?{" "}
        <Link href="/tickets" className="font-bold text-primary underline-offset-4 hover:underline dark:text-secondary">
          Find my ticket
        </Link>
      </p>
    </div>
  );
}
