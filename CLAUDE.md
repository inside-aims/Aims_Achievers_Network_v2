
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun dev        # Start development server
bun build      # Build for production
bun start      # Run production server
bun lint       # Run ESLint
```

Use **Bun** as the package manager (not npm/yarn/pnpm). The lockfile is `bun.lock`.

## Architecture Overview

**Next.js 16 App Router** with React 19 and TypeScript. Styling via **Tailwind CSS v4** with CSS variables (OKLCH color space defined in `app/globals.css`). UI primitives from **shadcn/ui** (New York style, zinc base, configured in `components.json`).

### Routing

- `app/(root)/` — Pages wrapped in the main `RadavilleNav` + `Footer` layout
- `app/about/` — About page (outside root group)
- Dynamic routes use `[eventId]`, `[categoryId]` segments

### Component Structure

```
components/
├── ui/          # shadcn/ui primitives (button, card, dialog, etc.)
├── features/    # Feature-grouped components (home, events, nominations, gallery, about, outlets)
├── layout/      # Nav, Footer, page-level layout
├── builders/    # Reusable form field wrappers (input, select, textarea)
├── shared/      # Cross-feature utilities
└── extras/      # Misc components (event-card)
```

### Animation Stack

Three animation systems are used in combination — pick the right tool:

- **GSAP + ScrollTrigger** — scroll-driven animations; use the `useGsapScroll()` hook (`hooks/`) which handles cleanup
- **Motion** — component-level enter/exit transitions
- **Lenis / react-lenis** — smooth scroll behavior (wraps the app in a provider)

### Styling Conventions

- Use `cn()` from `lib/` (wraps `clsx` + `tailwind-merge`) for conditional class merging
- Component variants use `class-variance-authority` (CVA)
- Color tokens live in `app/globals.css` as CSS variables; use them rather than hardcoded colors
- `tw-animate-css` provides utility animation classes

### Image Domains

`next.config.ts` whitelists remote image patterns for: `unsplash.com`, Prismic, and `randomuser.me`.

### Utilities

- `lib/` — `cn()` class helper, `getDaysLeft()` event countdown
- `providers/` — Theme provider (next-themes for dark/light mode)
- No external state management library; use React Context or local state

## Project rules (read before any work — the user should not have to repeat these)

### Working style
- Be fast and direct. Do the task; don't re-plan, re-verify or redo finished work.
- **Design first for new pages:** before coding a new or redesigned page, build a design canvas (Claude artifact, "Design" type) with 2–4 options per section **plus mobile boards**, then wait for the user's picks. Code only the picked options.
- Commit only when the user asks. The public-site revamp lives on branch `website-revamp`. Commit messages are at least 20 characters.
- Pasted AI-generated specs: check them against the repo first; never apply destructive parts (e.g. replacing the schema) verbatim — adapt, then tell the user what changed.

### Code conventions
- Comments: only `//` (TS) and `{/* */}` (JSX). `/* */` is fine inside CSS.
- Icons: library icons only (lucide-react, react-icons). No hand-drawn SVG icons.
- Avoid "AI-generated" design tropes: italic half-headings, an eyebrow on every section, fake toasts or testimonials, filler copy. Write plain, specific copy.
- Don't hardcode environment-specific values (URLs, keys, domains); read them from env/config such as `lib/site`.

### Design system
- **Colours:** CSS variables from `app/globals.css` only — no hex/rgb in components. The brand primary is navy `oklch(0.3233 0.1025 253.8852)` (#14315F). `--primary`, `--navy` and light-mode `--ink` are the same navy, so the scrolled nav, footer, drawer, ink bands, buttons and highlighted cards all match. Gold is `--secondary` (and is primary in dark mode). Feature tints: `vote-*`, `ticket-*`, `org-*`, `xolace-*`.
- **Layout wrappers:** `Section`, `Container`, `SectionHeader` from `components/shared/section.tsx`; `Reveal` from `components/shared/reveal.tsx`. Older pages use the `.feature` / `.feature-no` padding classes from globals.css. Never hardcode `px-4 md:px-8 lg:px-16`.
- **Type scale:** `text-display-xl`, `text-display-lg`, `text-display`, `text-title`, `text-lead`, `text-body`, `text-eyebrow`. Fonts: `font-display`, `font-body`, `font-code`.
- **Buttons and inputs:** pill shaped (`rounded-full`), at least 44px tall.
- **Modals:** use `components/ui/dialog.tsx` as it is (styled after askorin.app): a compact centred card from `sm` up, a bottom sheet with a grab handle on phones, a blurred overlay, a round close button and an optional `DialogIcon`. Widen only with `sm:max-w-*`.
- **Logo:** the Seal mark in `components/shared/LogoMark.tsx`. Nav: `components/layout/SiteNav.tsx`.
- **Event card:** `components/features/events/event-tile.tsx`, shared by the home page and /events.

### Backend facts
- Supabase files are legacy; the app runs on Convex.
- Ticket payments use **Moolre** (Payment Link plus a status check, `/webhooks/moolre`). Voting and USSD still use **Paystack**; don't touch them when working on tickets.
- Never name the payment provider (Paystack, Moolre…) in user-facing copy, since it may change. Say "Mobile Money or card" or "your payment".

### Checking UI changes
- Type check with `node_modules/.bin/tsc --noEmit -p .` and lint with `bun lint` (`bunx` and `python` aren't on PATH on this Windows machine).
- Screenshots: headless Chrome against `bun dev`. The first request after an edit compiles, and its screenshot can come back blank, so warm the route with curl first. In Git Bash, set `MSYS_NO_PATHCONV=1` and use `C:/...` paths for script arguments.

<!-- convex-ai-start -->
## Convex

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read `convex/_generated/ai/guidelines.md` first** for important guidelines on how to correctly use Convex APIs and patterns. The file contains rules that override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running `npx convex ai-files install`.
<!-- convex-ai-end -->
