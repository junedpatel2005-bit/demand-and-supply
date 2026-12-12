# My Palej

Hyper-local demand & supply marketplace for Palej (Bharuch, Gujarat). Buy and sell goods, hire services, find jobs and local information — all in one place.

## Tech Stack

- **Next.js 16** (App Router, Turbopack) with React 19
- **Prisma 6** + PostgreSQL
- **Tailwind CSS 4** (via `@tailwindcss/turbopack`)
- **bcryptjs** for password hashing
- Cookie-based sessions signed with `AUTH_SECRET`

## Features

- Home page with categories, special offers, new arrivals and pre-owned/exchange sections
- Browse marketplace with market-side (demand/supply), category, condition and search filters
- Listing detail with call / WhatsApp contact, view counter and inquiry form
- Free ad posting (login required) with category, condition, frequency, skill level and price
- Login and registration with hashed passwords and signed session cookies
- My Account page (your ads, stats, logout), public seller profiles
- Inquiries inbox (received and sent) with call / WhatsApp replies

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create your env file from the example and set your PostgreSQL password:

```bash
copy .env.example .env
```

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/mypalej?schema=public"
AUTH_SECRET="replace-with-a-long-random-string"
```

3. Create the database schema and seed demo data:

```bash
npm run db:push
npm run db:seed
```

4. Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Accounts

Seeded users share the password `palej123`:

| Phone | Role |
| --- | --- |
| 9876543210 | Admin / My Palej Portal |
| 9825123456 | Ahmed Cloth Store |
| 9904987654 | Ramesh Services & Labour |
| 9723456789 | Irfan Patel |

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run db:push` | Push the Prisma schema to the database |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |

## Project Structure

```
prisma/
  schema.prisma      # Users, categories, listings, images, inquiries, saved listings
  seed.ts            # Demo users, categories and listings
src/
  app/               # Routes: home, browse, listing/[slug], post-ad, login, register,
                     # profile, profile/[id], inquiries, not-found
  components/layout/ # Header and mobile bottom navigation
  lib/
    actions.ts       # Listing + inquiry server actions
    auth-actions.ts  # Login, register, logout server actions
    session.ts       # Signed cookie sessions
    prisma.ts        # Prisma client singleton
```
