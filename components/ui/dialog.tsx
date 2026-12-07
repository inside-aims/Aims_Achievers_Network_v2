"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

// One modal style for the whole app: a compact centred card on desktop and a
// bottom sheet on phones, over a blurred page. Callers can still widen it with
// a sm:max-w-* class on DialogContent.

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/35 backdrop-blur-[6px] duration-300",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        // Lenis must not hijack scrolling inside a tall sheet
        data-lenis-prevent
        className={cn(
          "bg-background text-foreground font-body fixed z-50 grid gap-5 overflow-y-auto overscroll-contain shadow-[0_30px_80px_-20px_rgba(8,17,34,0.45)] outline-none",
          // Phones: bottom sheet that slides up
          "inset-x-0 bottom-0 max-h-[92dvh] w-full rounded-t-[28px] px-5 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]",
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          // Wider screens: compact card in the middle
          "sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:max-h-[88dvh] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px] sm:p-7",
          "sm:data-[state=open]:slide-in-from-bottom-4 sm:data-[state=closed]:slide-out-to-bottom-4 sm:data-[state=open]:zoom-in-95 sm:data-[state=closed]:zoom-out-95 sm:data-[state=open]:fade-in-0 sm:data-[state=closed]:fade-out-0",
          // Pill buttons and inputs, like the rest of the site
          "[&_[data-slot=button]]:rounded-full [&_[data-slot=button].w-full]:min-h-12 [&_[data-slot=button].w-full]:text-[15px] [&_[data-slot=input]]:h-11 [&_[data-slot=input]]:rounded-full [&_[data-slot=input]]:px-4 [&_textarea]:rounded-[20px] [&_textarea]:px-4",
          className
        )}
        {...props}
      >
        {/* Grab handle so the sheet reads as a sheet on phones */}
        <span aria-hidden className="bg-border absolute top-2.5 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full sm:hidden" />
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="bg-accent text-foreground/70 hover:text-foreground hover:bg-accent/70 focus-visible:ring-ring absolute top-4 right-4 grid size-9 place-items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

// Optional icon above the title: a brand tile with a soft glow
function DialogIcon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-icon"
      aria-hidden
      className={cn(
        "bg-primary text-secondary mx-auto grid size-16 place-items-center rounded-[20px] shadow-[0_16px_40px_-10px] shadow-primary/50 dark:text-ink [&_svg:not([class*='size-'])]:size-7",
        className
      )}
      {...props}
    />
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 px-6 text-center", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end [&_[data-slot=button]]:min-h-11",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-[22px] leading-tight font-extrabold tracking-[-0.01em] text-balance [&.flex]:justify-center", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-[15px] leading-relaxed text-pretty", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
