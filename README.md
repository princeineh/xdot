# DotX / iFarm Africa

**Africa, introduce yourself.**

A continental creator network — a living directory of African workers, makers,
artists, farmers, developers and tradespeople.

---

## What this is

DotX is a platform agent that powers the core loop:

1. Create profile
2. Say Hi
3. Share work
4. Discover people
5. Invite friends

Everyone is visible. Everyone can connect. No gatekeeping.

---

## Running the agent

```bash
# Install dependencies
npm install

# Run in development mode (no build needed)
npm run dev

# Or build and run
npm run build
npm start
```

Requires Node.js 18+.

## Web prototype (browser)

Open `web/index.html` in a browser (or serve the folder with any static server).

### Optional: Supabase persistence for hidden engine

The web app now supports syncing engine behavior data to Supabase in addition to local storage.

1. Create a table in Supabase:

```sql
create table if not exists dotx_engine_states (
  actor_id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
```

2. In `web/index.html`, set these globals before the main script runs:

```html
<script>
  window.DOTX_SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
  window.DOTX_SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';
  window.DOTX_SUPABASE_TABLE = 'dotx_engine_states';
</script>
```

If these values are not set, the app keeps working with local storage only.

---

## Project structure

```
src/
  data/
    types.ts        — all core types (User, Project, Introduction, etc.)
    store.ts        — JSON-backed data store (swap for DB in production)
  utils/
    formatter.ts    — terminal display helpers
    validator.ts    — input validation
  agent/
    prompts.ts      — agent voice, copy, constants
    onboarding.ts   — new user registration flow
    profile.ts      — profile scoring, stat sheet, live status
    sayhi.ts        — Say Hi introduction system + daily tokens
    coins.ts        — coins & tokens, referral rewards
    discovery.ts    — search and filter live profiles
    tracker.ts      — projects, ongoing work, invite flow
    index.ts        — main agent loop
data/
  users.json        — created automatically on first run
  introductions.json
docs/
  product-blueprint.md
```

---

## Core mechanics

### Profile completion
Every new user builds a profile before going live.
A completion score (0–100) is calculated. Minimum 60% to appear in discovery.

### Say Hi
Users send structured 160-character introductions.
No links. No spam. Human-first.

### Daily tokens
Each user gets 50 introduction tokens per day.
Earn more through activity. Buy extras with coins.

### Coins
Coins are earned by inviting friends, adding projects, receiving recommendations,
and logging in daily. Spend them on visibility boosts and extra tokens.

### Referral chain
- Invite someone → +15 coins
- They become active → +25 coins
- They invite others → +10 coins

---

## Philosophy

Africa has talent without visibility.

This platform fights that.

*Where Africa meets Africa.*
