# Deliverability Checkup

A web app that connects to outbound sequencers (Smartlead, Instantly, Lemlist, etc.), charges $0.10 per sender, and produces deliverability reports (SPF, DMARC, MX, DKIM).

## Security (Non-Negotiable)

- **No passwords** — We never collect or store user passwords for third-party platforms.
- **Auth types**: API Key / Personal Access Token, or OAuth (Nango/custom).
- **Token encryption** — All stored tokens are encrypted at rest, server-side only.

## Stack

- Next.js 14 App Router + TypeScript
- Tailwind CSS + shadcn/ui + Framer Motion
- NextAuth (Google OAuth) for app login
- Prisma + PostgreSQL
- Stripe Checkout + Webhooks
- Zod validation

## Env Vars

Copy `.env.example` to `.env.local` and fill in:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_URL` | App URL (e.g. `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | Generate: `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | Stripe secret key (sk_test_...) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (whsec_...) |
| `ENCRYPTION_KEY` | 64 hex chars: `openssl rand -hex 32` |
| `USE_MOCK_SENDERS` | Optional: `"true"` for demo/mocked sender data |
| `NANGO_*` | Optional: Nango keys if using oauth_nango providers |

## Local Dev

### 1. Install & Setup

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your values
```

### 2. Database

```bash
npm run db:push
npm run db:seed
```

### 3. Stripe Webhook Forwarding

For local development, use Stripe CLI to forward webhooks:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the webhook signing secret (e.g. `whsec_...`) and set `STRIPE_WEBHOOK_SECRET` in `.env.local`.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

## Flow

1. **Connect** — Link providers (API key only). Tokens encrypted.
2. **Senders** — Sync senders, select for scan. Total = count × $0.10.
3. **Pay & Run** — Stripe Checkout. On webhook success, purchase marked paid.
4. **Scan** — Run deliverability scan for selected senders.
5. **Results** — SPF, DMARC, MX, DKIM (heuristic) scores + fixes.

## Scoring Rubric

- **SPF** (25 pts): Presence, mechanism (-all/~all preferred)
- **DMARC** (25 pts): Presence, policy (reject > quarantine > none)
- **MX** (25 pts): Presence of MX records
- **DKIM** (25 pts): Heuristic check at default/selector1 — *verify in DNS per ESP*

Grade: A (90+), B (75+), C (60+), D (40+), F (&lt;40)

## Sequence Library

`/library` — 50 cold email sequence archetypes (informational only, no sending).

## Providers

- **Smartlead** — API key (docs: [Smartlead API](https://helpcenter.smartlead.ai/en/articles/125-full-api-documentation))
- **Instantly** — API key (docs: [Instantly API](https://developer.instantly.ai/))
- **Lemlist** — API key / Basic auth (docs: [Lemlist API](https://developer.lemlist.com/))
- Mock adapters for demo

Sender listing may use mocked data if endpoints are unavailable; set `USE_MOCK_SENDERS=true` for demo.
