# The Circuit — CXO Network Community Platform (Beta)

A working beta of the Phase 1 "must-have launch" scope described in the product design
doc: a private, branded, mobile-first web app for a curated CXO network. Built with
Next.js (App Router), Prisma, and SQLite so it runs standalone with no external
services.

## What's implemented

- **Segmentation backbone** — members belong to function/industry/region/tier
  segments; events and posts can target them.
- **Auth** — passwordless magic-link flow (email → link → session), plus a demo
  login panel so reviewers can jump in as any seeded persona without a real inbox.
- **Migration & onboarding** — accounts are pre-seeded "staged" the way a real
  migration from Mighty Networks would land them; first login runs the 60-second
  welcome flow (confirm photo/name/title/company, set digest cadence, connect
  calendar).
- **Profiles** — full field set from the spec, faceted directory search, profile
  completion meter, meeting requests.
- **Events** — personalized "for you" vs. "all open events" views, two-tap
  registration, waitlist with automatic promotion, outbound calendar sync (Google /
  Outlook links + downloadable .ics), "who's coming" with segment-match highlighting.
- **Spaces & feeds** — The Lobby (network-wide) plus per-space feeds with pinned
  posts, join/request-to-join.
- **The Library** — collections of recordings/briefings/presentations/podcast items.
- **Notifications** — in-app inbox with per-type icons and read state.
- **Admin console** — segmentation manager, event manager, and an analytics
  dashboard (activation rate, event fill rate, calendar add-rate, connection rate,
  at-risk/un-onboarded members).

Not built in this beta (flagged as Phase 2/3 in the source doc): native iOS/Android
apps, real inbound calendar RSVP webhooks, VideoAsk-style video surveys, AI
matchmaking, benchmarking-poll UI (the data model exists, no UI yet), wallet passes.

## Running it

```bash
npm install        # also runs `prisma generate` via postinstall
npm run db:migrate  # creates prisma/dev.db and applies the schema
npm run db:seed     # seeds ~37 members, spaces, events, posts, library items
npm run dev
```

Open http://localhost:3000 — you'll land on `/login`. Use the "Demo shortcuts" panel
to sign in as a seeded member (a full member, an admin, a space host, or a
just-migrated member to see the welcome flow), or enter any seeded member's email
to go through the real magic-link flow (the "email" is shown on-screen since there's
no inbox wired up in the beta).

## Stack notes

- **Data**: SQLite via `@prisma/adapter-libsql` (driver adapters are required for
  SQLite as of Prisma 7; `better-sqlite3` needs a native build step that isn't
  available in every sandbox, so libsql's prebuilt binaries are used instead).
- **Auth**: custom cookie-session table, not a third-party auth library — kept
  intentionally simple for a beta.
- **Styling**: Tailwind v4 with a small CSS-variable design system (`globals.css`)
  for an editorial, "private members' club" look in both light and dark mode.
