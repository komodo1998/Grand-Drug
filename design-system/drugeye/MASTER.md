# Grand Drug — Design System (MASTER)

Generated and adapted with `ui-ux-pro-max` for a high-density clinical pharmacology & drug reference desktop workstation built in Rust.

## Design Dials
- **Variance:** 5/10 — Balanced / Modern Swiss Precision
- **Motion:** 4/10 — Crisp, restrained transitions (120–200ms, respects `prefers-reduced-motion`)
- **Density:** 8/10 — Dense Clinical Reference Workstation (4/8px spacing rhythm)

## Visual Direction
- **Style:** Minimalism & Swiss Style + Flat Design (no gaudy gradients, no heavy drop shadows, no neon glows, no emoji icons)
- **Layout:** App-shell 3-column workstation — Compact Left Rail (`220px`, collapsible to `64px`) + Virtualized Results List/Table + Docked Right Drug Monograph Inspector (`440px–520px`)
- **Brand Personality:** Calm clinical authority, immediate scannability for busy pharmacists and physicians, crystal-clear English + Arabic RTL typography.

## Color Tokens (Light & Dark, WCAG ≥ 4.5:1 Verified)

| Token | Light Mode | Dark Mode | Role |
|-------|------------|-----------|------|
| `--bg-canvas` | `#F4F7F6` | `#0B1210` | App shell backdrop |
| `--bg-surface` | `#FFFFFF` | `#111A17` | Primary cards, table, inspector |
| `--bg-subtle` | `#EDF2F0` | `#192622` | Toolbars, pills, headers |
| `--bg-hover` | `#E6EEEC` | `#1F302A` | Interactive row/button hover |
| `--bg-selected` | `#DCFCE7` | `#123322` | Active selected drug row |
| `--border` | `#D8E2DE` | `#243630` | Hairline dividers |
| `--border-strong` | `#B7C8C1` | `#354D45` | Input & button borders |
| `--text-primary` | `#0F1F1B` | `#ECF4F1` | Trade names, headings, prices |
| `--text-secondary` | `#3D524C` | `#B4C8C1` | Active ingredients, metadata |
| `--text-muted` | `#5B706A` | `#8AA39B` | Captions, hints, column headers |
| `--primary` | `#15803D` | `#22C55E` | Pharmacy emerald primary actions |
| `--primary-hover` | `#166534` | `#4ADE80` | Primary hover |
| `--on-primary` | `#FFFFFF` | `#052E16` | Text on primary fill |
| `--accent` | `#0369A1` | `#38BDF8` | Trust blue links, similars/class badges |
| `--warning` | `#B45309` | `#FBBF24` | Shortage (N/A), caution states |
| `--danger` | `#DC2626` | `#F87171` | Price increase alert, expired, remove |

## Typography (Offline-Safe)
- **UI & Headings:** `'Figtree', 'Inter', 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif` (weights 400/500/600/700; tight `-0.015em` tracking on headings)
- **Arabic RTL:** `'Noto Sans Arabic', 'Segoe UI', 'Tahoma', sans-serif` with `dir="auto"` and `unicode-bidi: plaintext`
- **Numeric / Codes / Prices:** `'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace` with `font-variant-numeric: tabular-nums`
- **Type Scale:** `11px` micro labels (uppercase tracked) / `12px` metadata & table headers / `13px` dense table rows / `14px` body & inspector / `18px–22px` drug title & KPI numbers / `28px` price hero.

## Icons & Visual Discipline
- Inline **Lucide-style vector SVG icons** (`16px` / `18px` / `20px`, consistent `1.75px` stroke width, `stroke-linecap="round"`, `stroke-linejoin="round"`).
- **Zero emojis** as UI icons.
- Decorative icons beside visible labels carry `aria-hidden="true"`. Icon-only buttons carry explicit `aria-label` + tooltip with keyboard shortcut.

## Motion Tokens
- `--ease`: `cubic-bezier(0.22, 1, 0.36, 1)`
- `--t-fast`: `120ms` (hover, focus ring, button press)
- `--t-med`: `200ms` (drawer, modal, view crossfade)
- `@media (prefers-reduced-motion: reduce)` disables all non-essential transitions.

## Accessibility Checklist
- Focus rings (`2px solid var(--primary)`, `2px` offset) visible on keyboard navigation.
- Complete keyboard workflow: `/`, `Ctrl+K`, `↑`/`↓`, `Enter`, `S`, `A`, `F`, `C`, `P`, `D`, `Esc`.
- Status communicated with text + icon + color (never color alone).
- Light and dark mode contrast verified ≥ 4.5:1 for normal text.
