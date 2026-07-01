# DreamLens — "Nocturne" theme

Dark, aurora-lit theme inspired by reference designs (Somnia auth screen + a
"Deep Subconscious" dashboard). Tokens live in [`app/globals.css`](app/globals.css);
fonts load in [`app/layout.tsx`](app/layout.tsx).

## Visual style
Dark-first, moody, spa-like. Near-black canvas with a soft **aurora** (blurred
teal / blue / violet blobs) behind the auth and landing pages, **glassmorphism**
panels over it, and solid dark cards on the app screens. Elegant high-contrast
serif display type over clean sans UI.

## Color (dark only)
| Role | Value |
|------|-------|
| Canvas | `#0a0e15` (near-black navy) |
| Card | `#10151f` · nested `#121a28` · input `#0c111a` |
| Primary (buttons) | lavender `#c3b6f7` with dark text `#17132b` |
| Accent (active nav, data, highlights) | mint/teal `#2dd4bf` |
| Violet | `#a78bfa` |
| Text | `#e9ebf2` · soft `#a3aabd` · muted `#6f7789` |
| Lines | `rgba(255,255,255,0.10)` |

Dual-accent system: **lavender** for primary CTAs (like the reference "Get
Started"), **teal** for active state, brand mark (☾), eyebrows, and data.

Tradition swatches are dark jewel tones: islamic `#2a3d66`, chinese `#5c2f3a`,
western `#1f4d43`, spiritual `#3d2f63`.

## Typography
- **Playfair Display** — display serif for the wordmark, page titles, dream
  titles, and tradition names (`--font-serif`, also aliased to `--font-hand`).
- **Inter** — body, labels, and UI (`--font-sans`).

## Utilities
- `.aurora` — fixed full-screen aurora backdrop (auth + landing).
- `.glass` — frosted panel: translucent surface + `backdrop-blur` + hairline border.
- `.app-header` / `.pb-safe` — safe-area insets (notch / home indicator).
- `.dl-rise` / `.dl-spin` — calm reveal + spinner; respect `prefers-reduced-motion`.

## Note
Dev tip: after editing `globals.css` tokens, Turbopack can serve a stale CSS
cache — restart the dev server (or `rm -rf .next`) if colors don't update.
