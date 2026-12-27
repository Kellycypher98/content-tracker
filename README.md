# Content Tracker

[![CI](https://github.com/Kellycypher98/content-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/Kellycypher98/content-tracker/actions/workflows/ci.yml)

**Live demo:** https://content-tracker-gilt.vercel.app

A personal content operations app for **thecypher_hq**, my tech and security Instagram page. I publish short explainers and need one place to manage the full pipeline: idea, hook, script, caption, scheduled post, published reel, and engagement review.

## What works now

- Six-stage pipeline board: Idea, Scripting, Ready, Scheduled, Published, Reviewed
- Add ideas with topic and hook, then move cards through the pipeline
- Engagement snapshot logging per reel: views, likes, saves, comments, and non-follower views when Instagram shows them
- Insights that treat saves as the strongest signal: engagement rate, saves per 1,000 views, non-follower share, and a remake verdict
- Weekly review that uses only the latest snapshot per reel, so totals never double-count, and recommends the next action
- Local-first persistence in the browser, seeded with the real first-reel Blackshades figures from 15 and 16 December 2026
- Unknown metrics stay unknown: if the follower split was not captured, it is stored as `null`, not zero

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Verify it:

```bash
npm test          # 9 unit tests
npm run typecheck
npm run build
```

## Stack

Next.js, React, TypeScript, CSS, Supabase and PostgreSQL for the production data model.

The MVP is deliberately local-first so it runs with no account and no keys. The production schema is in `supabase/migrations/0001_initial_schema.sql`: ideas, scripts, captions, posts, engagement snapshots and reviews, every table scoped to its owner with Row Level Security (`owner_id = auth.uid()`, directly or through its parent idea or post). Copy `.env.example` to `.env.local` when wiring up Supabase; never commit real keys.

## Design decisions

- **Saves over likes.** A save means someone wants the explainer again, which is what a security education page is selling. The remake verdict is driven by saves per 1,000 views and non-follower reach.
- **Snapshots, not overwrites.** Engagement is a time series, so each check is a new snapshot and growth between checks is computable.
- **Honest missing data.** Metrics Instagram does not show are `null` end to end, in the type, the insight logic and the database.
- **Accessible by default.** Labelled controls, visible focus states, keyboard-operable pipeline buttons instead of drag-only interaction, and a responsive board.
- **Quiet ops-ledger design.** Summary numbers first, hairline pipeline columns, one indigo accent, tabular metrics, light and dark themes, search and stage filters with a live count. The full token and pattern spec is in [DESIGN.md](DESIGN.md).

## Ownership

Personal project, solely owned by me. Not university work, not employer work, and no thesis code. It stores only my own content plans and aggregate engagement numbers for my page, no other people's personal data and no third-party account credentials.

## Next

1. Supabase auth and sync, replacing local storage with the RLS schema above
2. Caption and hashtag library with reuse tracking
3. Charts for views and saves over time, plus hook and topic breakdowns
4. Add screenshots of the pipeline board and weekly review

## CV bullet

Built a Next.js and TypeScript content tracker for my tech and security Instagram page, with a six-stage publishing pipeline, engagement snapshot logging, and tested insight logic that flags remake-worthy reels from saves per 1,000 views and non-follower reach; production data model uses Supabase PostgreSQL with Row Level Security.
