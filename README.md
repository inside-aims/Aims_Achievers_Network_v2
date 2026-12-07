# Aims Achievers Network

Ghana's platform for award events: paid voting (web + USSD), public nominations, and QR e-ticketing with gate scanning.

## Stack

- **Next.js 16** (App Router) · React 19 · TypeScript
- **Tailwind CSS v4** · shadcn/ui · GSAP, Motion, Lenis
- **Convex** — database, functions, crons, file storage, auth (`@convex-dev/auth`)
- **Paystack** — vote payments · **Arkesel** — SMS · **Resend** — email

## Getting started

```bash
bun install
cp env.example .env.local   # fill in values
bunx convex dev             # starts the Convex backend and generates types
bun dev                     # http://localhost:3000
```

Backend-only secrets (e.g. `PAYSTACK_SECRET_KEY`, `JWT_PRIVATE_KEY`) must also be set on the Convex deployment with `bunx convex env set NAME value`. See `env.example` for the full list.

## Scripts

| Command | What it does |
|---|---|
| `bun dev` | Start the Next.js dev server |
| `bun run build` | Production build |
| `bun start` | Run the production build |
| `bun lint` | ESLint |

## Project layout

```
app/(root)/        Public site: landing, events, voting, nominations, tickets, gallery, outlets
app/(auth)/        Login, forgot password
app/(dashboard)/   Organizer (/user/[profileId]) and admin (/admin/[profileId]) dashboards
app/api/           Paystack init, USSD gateway, downloads
convex/            Schema, queries/mutations, webhooks (http.ts), crons
components/        ui/ (shadcn), features/, layout/, shared/
```

## How payments flow

1. The client creates a payment intent in Convex (`voting.createPaymentIntent` / `tickets.createTicketOrder`), which locks the price and returns a reference (`AAN-…` for votes, `TKT-…` for tickets).
2. `/api/paystack/initialize` opens Paystack checkout.
3. Paystack calls `convex/http.ts` → `/webhooks/paystack`; the signature is verified and the vote is recorded or tickets are issued.

Organizer accounts are created by admins only; the public "Start an event" form feeds a lead queue (`eventRequests`).
