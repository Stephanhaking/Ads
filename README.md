# The 1%

Commit to something real, do the work, and prove it to people who check.
Weekly challenges, commitments with something at stake, peer-reviewed proof.
No ads, no infinite feed.

## Run it

Needs Node.js 22.13 or newer (uses the built-in `node:sqlite`).

```bash
npm install
npm run dev              # http://localhost:3000, database in data/app.db
npm test                 # backend rules and API tests
npm run typecheck
npm run lint
npm run build && npm start
npm run preview:build    # one self-contained HTML file (API runs in the browser)
```

Environment variables:

| Variable | Default | What it does |
|---|---|---|
| `DATABASE_PATH` | `data/app.db` | SQLite file. Needs a persistent disk (not a serverless function). |
| `DEMO_TOOLS` | off | `1` shows "Simulate a failure" on commitments. Keep off in production. |
| `ANTHROPIC_API_KEY` | unset | When set, Claude (`claude-opus-5-5`) writes personal plans; otherwise built-in rules do. Answers are sent to Anthropic only when this is set. |

## How it works

- **Accounts:** email and password (scrypt), session token stored hashed, httpOnly cookie,
  login rate limit, same-origin check on every write.
- **Points ledger:** every point is a ledger row with a source: `self` (check-ins),
  `proof` (peer-validated), `measured` (server-timed Focus Lock) or `penalty`.
  Totals are always derived, never stored.
- **Fair play:**
  - self-reported points are capped at 150 a day and count half toward rank;
  - a check-in can only be undone on the same day;
  - a proof needs 2 approvals from other members, and nobody reviews their own;
  - reviewers are credited only when they match the final decision;
  - Focus Lock time comes from the server clock.
- **Commitments:** settled on the server. One failure per day, missed days looked back at most 7
  days, auto-pause after 3 failures in a row. Money at stake goes 100% to the chosen cause.
  **Payments are not live**; failures are recorded only.
- **Standing:** real percentiles appear only once there are 20 members.
- **Personal plans:** members describe goals, obstacles, habits to build and break, screen time,
  minutes per day and best time; the app writes a one-week challenge with 4 to 6 daily tasks.
  With an API key, Claude writes it (structured output, low effort, 25 s timeout, server-side
  fallback on refusals); on any failure or without a key, deterministic rules
  (`src/backend/planner.ts`) write it instead.
- **Journey journal:** dated entries numbered by the member's day on the app (Day 1, Day 2...),
  up to 1,000 characters, private by default. Public entries appear in the feed as
  "Journal · Day N". Members can switch an entry between private and public or delete it.
- **Seasons:** one leaderboard per calendar month of the member's local days, same scoring as
  rank (proven work in full, self-reported at half). Ties go to more verified points. Members
  can hide from the leaderboard. A season closes 8 days after it ends (once no late penalty can
  land in it) and its final standings are written to `season_results`.
- **World and friends:** the season has two boards. World ranks everyone shown on it. Friends
  ranks the member and the people they follow (follow from the feed or the world board, or by an
  8-character friend code), with each friend's world position alongside. Someone hidden from
  the world still appears to friends they follow back.
- **Season marks (no money):** Season winner, Podium and Top 10, given only in seasons with at
  least 5 ranked members. **Verified 1%**: top 1% of a closed season with at least 100 ranked
  members and at least half the score from verified work (peer-reviewed proofs, Focus Locks).
  It is permanent and shows next to the member's name in the feed and leaderboard.
- **Growth areas:** 13 plain areas (Study, University, Coding, Business, Career, Money, Content,
  Languages, Creative, Fitness, Health, Mind, Networking). Members pick 1 to 5 at sign-up, the
  first is their main one, and can change them on their profile. Migration v6 renamed the old
  areas (Body, Craft, Wealth, Network).
- **Learn (self-study):** the member describes what they want to learn; the tutor writes a
  program (stages, ideas, a stage test and a project per stage) that the member reads before the
  first lesson. Then, for each idea: teach it first, check it with a question, have the member
  explain it back. Each stage ends with a test on new cases without hints (pass at two thirds;
  missed ideas are taught again). Lessons open in **Live** mode: a sphere of flowing light (a small WebGL shader, with a 2D
  fallback) speaks
  the explanation sentence by sentence (browser speech synthesis, Portuguese or English voice
  picked from the text), captions show what is being said, and the board under it draws each
  part as it is spoken. The member answers by voice (browser speech recognition; after the first
  spoken answer the tutor listens again by itself) or types. With no voice on the device the
  lesson runs on captions with a reading timer. **Chat & map** shows the same lesson as a
  conversation next to the canvas the tutor draws on. New explanations play like a whiteboard: the words are written in,
  then the drawing builds block by block (formulas written left to right, lines traced, bars
  grown, steps and boxes one at a time), then the question; click to skip, Replay to watch again,
  everything static with reduced motion. Canvas blocks are mostly figures: funnels, pictograms (part of a whole as a grid
  of little pictures), side-by-side comparisons, gauges, loops, picture cards, pies, flows with
  pictures, charts and bars; plus formulas, tables, steps and code. Pictures come from a fixed
  icon list, drawn with plain React and SVG (nothing from the tutor runs as code). A knowledge map per topic tracks mastery per concept;
  mastery fades with a half-life that doubles with each success, and faded concepts are reviewed
  first. Tutors only judge answers (correct, explained, partial, wrong); fixed rules in
  `src/backend/learn.ts` move the numbers. Levels: Novice, Competent, Advanced, Expert, where
  Advanced and Expert also need stage projects approved by members (projects become proofs, so
  learning earns points only through verified work). With `ANTHROPIC_API_KEY`, Claude writes a
  program for any subject and teaches it (`src/backend/ai-tutor.ts`); without it, what the member
  types is matched to a built-in course ("Money that grows" in `src/backend/courses.ts`,
  "YouTube automation: the numbers" in `src/backend/course-youtube.ts`), taught by a
  hand-written tutor. Limits:
  8 topics, 200 messages a day.

The whole API is one function (`src/backend/api.ts`) that takes a database. Next.js route
handlers run it on `node:sqlite`; the static preview runs the same code on sql.js in the browser
(`src/preview/local-backend.ts`).

## Design

"The record": graph paper, ink-blue pen for actions, red for stakes, green for verified work.
Schibsted Grotesk for words, Martian Mono for numbers. Light and dark themes. Tokens live in
`src/app/globals.css`; components in `src/components/kit.tsx`. The logo is provisional
(`src/components/brand.tsx`); prompts for the final one are in `founder/logo-prompts.md`.

## Layout

```
src/backend/     db schema, rules, API, Node adapters, tests
src/app/         Next.js page, layout, /api route
src/components/  screens and UI kit
src/lib/         client store, API client, derived values
src/preview/     in-browser backend for the static preview
video/           30-second Remotion ad
founder/         brand, logo prompts, plans
```

## Not built yet

Password reset and email verification, account deletion and data export, real payments and a
charity partner, the desktop Focus Layer, translations. See `ROADMAP.md`.
