# DreamLens — Interpret Flow (Section B)

Next.js implementation of the **DreamLens Interpret Flow** design
(`DreamLens Interpret Flow.dc.html`). DreamLens lets you log a dream and read it
across four traditions — **Islamic (Ibn Sirin)**, **Chinese**,
**Western (Jung · Freud)**, and **Spiritual**.

## What's implemented

This builds **Section B — Today's Dream Entry → Interpretation** using
**Option 1 · Inline reveal** from the wireframe:

- One continuous screen: write at the top, tap **Interpret**, results grow below.
- The dream collapses to a slim header (with **Edit dream**) once interpreting.
- **All four** lenses run by default; chips filter the results in place.
- **Arabic auto-RTL** — typing Arabic flips the composer to right-to-left.
- Calm, meditative styling from the design notes (twilight indigo `#4338ca`,
  airy surfaces, Caveat display font).

## Stack

- Next.js 15 (App Router) · React 19 · TypeScript
- Tailwind CSS v4

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build && npm start   # production build
```

## Notes / next steps

- Interpretations are **mocked** in [`lib/interpretations.ts`](lib/interpretations.ts)
  (`interpretDream` resolves canned, lens-flavoured text after ~1.4s). Replace its
  body with a real call to your interpretation API — the return shape is what the
  UI consumes.
- The signed-in user is stubbed (`USER` in [`app/page.tsx`](app/page.tsx)); wire to
  real auth (OAuth Google/Apple + email per the product notes) when available.
- Options 2 (choose-lens step) and 3 (split view) from the wireframe are not built —
  Option 1 was chosen as the default. See [`DESIGN_NOTES.md`](DESIGN_NOTES.md).
