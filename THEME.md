# DreamLens — "Twilight Calm" theme

Chosen with the **ui-ux-pro-max** design engine and tuned for a meditative,
reading-heavy dream-journal app. Tokens live in [`app/globals.css`](app/globals.css);
fonts are loaded in [`app/layout.tsx`](app/layout.tsx).

## Visual style
Soft, airy "calm minimal": generous whitespace, large rounded surfaces
(24–32px), soft indigo-tinted glow shadows, gentle ease-out reveals.
Neumorphism was the engine's first pick but **rejected** for its low text
contrast — wrong for an app built around reading interpretations. Reading
discipline (high text contrast, comfortable measure) borrowed from the E-Ink
style; soft rounded surfaces from Bento.

## Color
Indigo `#4338CA` primary + dream violet `#7C3AED` accent.

| Role | Light | Dark (night-sky) |
|------|-------|------------------|
| Canvas | `#f4f1fb` + lavender glow | `#0f172a` + indigo glow |
| Card | `#ffffff` | `#192134` |
| Primary (CTA) | `#4338ca` | `#7f76ff` (lifted for contrast) |
| Accent | `#7c3aed` | `#a78bfa` |
| Ink / text | `#211d36` | `#f1f0f7` |

Dark mode auto-activates via `prefers-color-scheme: dark` and is purpose-built
for a *dream* app (midnight sky). All foreground/background pairs target WCAG AA.

## Typography
- **Caveat** — the journal "voice": the `DreamLens` wordmark and the
  "What is your Dream for Today?" hero only. Personal, handwritten.
- **Lora** (serif) — headings, dream titles, and the four tradition names.
  Calm, editorial, lends cross-cultural gravitas and reads well at length.
- **Raleway** (sans) — body text, labels, and UI. Light and airy (spa-like).

Pairing source: ui-ux-pro-max "Wellness Calm" (Lora + Raleway), plus Caveat as
the brand signature.

## Motion
Calm `dl-rise` reveal (0.5s ease-out) for results; staggered 90ms per card.
All motion respects `prefers-reduced-motion`.
