# DreamLens — product decisions
_(captured from the design project's CLAUDE.md)_

App: **DreamLens** — log dreams by date, get AI interpretations from multiple cultural/spiritual perspectives.

## Visual direction
- Responsive web app. Calm & meditative (soft, airy, spa-like).
- Palette: twilight indigo / midnight blue + violet. Primary accent `#4338ca`.
- Wireframes are vertical-scroll (NOT pannable canvas) — user is on a touch screen.

## Auth
- OAuth (Google, Apple) + email fallback.
- Sign-up captures: **full name in ONE field** + **date of birth**.
- First name shown top-right on every logged-in screen.

## Section B — Today's Dream Entry → Interpretation
- Box titled "What is your Dream for Today?". English + Arabic accepted; Arabic flows RTL automatically.
- Interpretation across 4 traditions: **Islamic (Ibn Sirin)**, **Chinese**, **Western (Jung · Freud)**, **Spiritual**.

## Interpret flow — 3 design options (from DreamLens Interpret Flow.dc.html)
1. **Inline reveal** — results grow beneath the dream; one continuous scroll. Least friction.
2. **Choose-lens step** — a deliberate "how do you want to read this?" panel before results.
3. **Split view** — dream stays left, interpretation fills the right (stacks on mobile).

## Cross-cutting questions still open
- Default to **all four** lenses, or make the user pick?
- Save results with the dream in the journal **automatically**, or only on tap-save?
