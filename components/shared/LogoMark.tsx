import { cn } from "@/lib/utils";

// Seal mark: an envelope whose gold flap opens into an A, held by a gold seal.
// A faint edge keeps the navy tile readable on dark and navy backgrounds; `onDark` forces it in light mode.
export function LogoMark({
  className,
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <rect width="64" height="64" rx="16" fill="#14315F" />
      <rect
        className={onDark ? undefined : "hidden dark:block"}
        x="0.75"
        y="0.75"
        width="62.5"
        height="62.5"
        rx="15.25"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity=".22"
        strokeWidth="1.5"
      />
      <path
        d="M13 30 32 11l19 19z"
        fill="#F3CD2F"
        stroke="#F3CD2F"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="13" y="28" width="38" height="24" rx="3.5" fill="#FFFFFF" />
      <path
        d="M14.5 30.5 32 43l17.5-12.5"
        fill="none"
        stroke="#14315F"
        strokeOpacity=".35"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="32"
        cy="43"
        r="5.2"
        fill="#F3CD2F"
        stroke="#14315F"
        strokeWidth="1.8"
      />
    </svg>
  );
}

// Full lockup: seal mark, the name, and NETWORK set small and spaced underneath
export function LogoLockup({
  onDark = false,
  size = "md",
  className,
}: {
  onDark?: boolean;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex items-center gap-2.5 font-body", className)}
    >
      <LogoMark
        onDark={onDark}
        className={size === "lg" ? "size-11" : "size-9"}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-extrabold tracking-tight",
            size === "lg" ? "text-xl" : "text-[17px]",
          )}
        >
          Aims Achievers
        </span>
        <span
          className={cn(
            "mt-1 font-code text-[10px] font-medium tracking-[0.32em]",
            onDark
              ? "text-secondary"
              : "text-ticket-strong dark:text-secondary",
          )}
        >
          NETWORK
        </span>
      </span>
    </span>
  );
}
