# DreamLens

Log the dreams you have and read them across four traditions —
**Islamic (Ibn Sirin)**, **Chinese**, **Western (Jung · Freud)**, and
**Spiritual** — then keep each dream and its interpretation in a private journal.

## Features

- **Accounts** — email + password sign up / sign in (full name + date of birth
  captured at signup). Sessions via Supabase Auth (cookie-based SSR).
- **Interpret** — write a dream (English or Arabic, auto-RTL), tag **how you felt**
  (emoji moods), pick one tradition, and get an interpretation from an LLM via
  **OpenRouter** (one chosen method per request). The interpretation always comes
  back in the **same language** the dream was written in.
- **Journal** — save a dream with its reading and moods; browse past dreams by date.
- **Insights** — a "Deep Subconscious" dashboard computed from your saved dreams:
  Emotional Resonance chart, Core Symbols, Theme Distribution donut, and an AI
  summary panel.
- **Theme** — "Twilight Calm" (see [`THEME.md`](THEME.md)): indigo/violet, light +
  night-sky dark mode, Caveat / Lora / Raleway.
- **Installable PWA** — mobile-first and touch-friendly across web, iOS, and
  Android. Web app manifest + maskable icons, theme color, `viewport-fit=cover`
  with safe-area insets, and an offline service worker. Add to home screen on a
  phone to run it full-screen like a native app. (Service worker registers in
  production builds only.)

## Stack

- Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4
- Supabase (Postgres + Auth) — project `DreamLens` (`sdqqcjckuftkajvdowkt`)
- OpenRouter for dream interpretation

## Routes

| Route | Access | Purpose |
|-------|--------|---------|
| `/` | public | Landing page |
| `/signup`, `/login` | public | Auth |
| `/today` | protected | Write + interpret a dream |
| `/journal` | protected | Saved dreams + interpretations |
| `/api/interpret` | protected | Calls OpenRouter (or mock fallback) |

`middleware.ts` refreshes the session and redirects unauthenticated users to `/login`.

## Setup

1. Install deps:
   ```bash
   npm install
   ```
2. Copy [`.env.example`](.env.example) to `.env.local` (Supabase values are already
   filled in for the DreamLens project). Add your OpenRouter key + model:
   ```
   OPENROUTER_API_KEY=sk-or-...
   OPENROUTER_MODEL=anthropic/claude-3.7-sonnet
   ```
   Until a key is set, `/api/interpret` returns a clearly-labelled **sample**
   interpretation so the app stays usable.
3. Run it:
   ```bash
   npm run dev      # http://localhost:3000
   ```

## Database

Schema (RLS-protected, each user sees only their own rows):

- `profiles` — `id` (→ `auth.users`), `full_name`, `date_of_birth`. Auto-created on
  signup by the `handle_new_user` trigger from signup metadata.
- `dreams` — `user_id`, `dream_date`, `title`, `body`.
- `interpretations` — `dream_id`, `user_id`, `tradition`, `model`, `content`.

DB types live in [`lib/database.types.ts`](lib/database.types.ts) (regenerate with the
Supabase CLI/MCP after schema changes).

## Notes

- **Email confirmation** is currently enabled on the Supabase project, so new
  accounts must confirm via email before signing in. For frictionless testing,
  disable it in the Supabase dashboard (Authentication → Sign In / Providers →
  Email → turn off "Confirm email").
- The interpret flow implements **Option 1 (inline reveal)** from the original
  design wireframe; see [`DESIGN_NOTES.md`](DESIGN_NOTES.md).
