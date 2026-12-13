---
name: editorial-broadsheet
description: Build print-grade editorial broadsheet websites, publications, portfolios, reports, and data journalism UI — 12-column hairline grids, ear-box mastheads, multi-column serif typography with drop caps, vermilion section bars, red-flanked banners, inverted color-blocked feature spreads, zero-dependency SVG charts, and optional animated Multi-Sheet Edition page-turning mode. Works for a new standalone site, a scoped feature inside an existing app (React, Next.js, Vue, Tailwind, shadcn/ui), or redesigning a generic AI-looking UI. Use when the user asks for an editorial, broadsheet, newspaper, magazine, publication, zine-press, or data-journalism site, report, portfolio, or redesign, or invokes /editorial-broadsheet.
---

# Editorial Broadsheet

Editorial Broadsheet brings **print-grade newspaper and contemporary magazine craft** to the web without sacrificing web ergonomics. Warm archival newsprint, hairline column rules, disciplined 12-column asymmetry, multi-column serif reading rhythm, surgical vermilion accent blocks, and zero-junk data journalism — paired with responsive collapse, native print support, and an optional **Multi-Sheet Edition** reading mode with tactile 3D sheet turns.

**Authority over decoration, typographic hierarchy over card bloat, hairline structure over heavy boxes.**

## Step 1 — Read the project, pick a mode & reading format

Before writing code, inspect the workspace (`package.json`, framework configs, stylesheets, routes, existing HTML). State both the **integration mode** and **reading format** in one line (e.g., *"Mode A (standalone) · Continuous Broadsheet with Edition toggle"*).

| Mode | When | What you build |
|---|---|---|
| **A. New site** | Empty folder or no existing UI stack | Self-contained `index.html` with [base.css](base.css) (and [edition.js](edition.js) if multi-sheet/drawers are used) inlined, Google Fonts `<link>`, zero build step. |
| **B. New UI in existing project** | Existing app/framework, adding a new editorial section, report, or route | Build inside the host stack using [base.scoped.css](base.scoped.css) (`@scope (.eb)`) wrapped in `<div class="eb">`, so host styles never change. |
| **C. Redesign** | Existing generic/AI-looking UI to restyle into Editorial Broadsheet | Preserve routes, copy, handlers, and tests; strip soft blobs, gradients, rounded pill cards, and glassmorphism; bring in [base.layered.css](base.layered.css) (`@layer base` / `@layer components`) so Tailwind utilities still win. |

**Pick the reading format:**
- **Continuous Broadsheet (default)** — Best for websites, portfolios, product launches, essays, changelogs, SaaS marketing, and documentation. Stacks `.eb-sheet` spreads vertically down the page with a sticky running folio bar (`.eb-folio`) that tracks the active section as you scroll, plus slide-over `<dialog class="eb-drawer">` continuation sheets (*"continued on page 04 →"*).
- **Multi-Sheet Edition** — Best for digital magazines, annual reports, pitch issues, lookbooks, and multi-chapter case studies. Set `data-format="edition"` on the root (`[data-eb-root]` or `<html>`) and include [edition.js](edition.js) for 3D paper-turn transitions, `←`/`→` keyboard & touch swipe turning, and the floating sheet navigator. For publications, include the **Scroll / Edition** segmented toggle in `.eb-folio` so readers can switch freely.

Then:
1. Clarify the subject/publication concept from the prompt (don't interrogate if details are sparse; invent cohesive, realistic editorial copy — never Lorem Ipsum).
2. **Run "Pick a direction first" (below)** for Mode A, new pages in Mode B, and every Mode C redesign (using real copy). Skip it only when the user names a direction, says *"just build it"*, asks for a single component, or edits an already-broadsheet page.
3. Load references on demand:
   - Tailwind / shadcn/ui project → read [references/tailwind-shadcn.md](references/tailwind-shadcn.md)
   - Charts, timelines, ledgers, statistical sidebars → read [references/data-journalism.md](references/data-journalism.md)
   - Multi-Sheet Edition animations, continuation drawers, print CSS → read [references/edition-mechanics.md](references/edition-mechanics.md)

## Mode A — standalone page

1. Default output: one self-contained `index.html` with [base.css](base.css) inlined verbatim at the top of `<style>`, followed by any page-specific overrides built solely from its CSS tokens.
2. Add the editorial Google Fonts pair:
   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com">
   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
   <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap" rel="stylesheet">
   ```
3. Inline [edition.js](edition.js) at the bottom of `<body>` whenever using Multi-Sheet Edition mode, live scroll-spy folio updates, continuation drawers, or the Late Edition dark-mode toggle. Put the tiny no-flash theme init snippet in `<head>` (see "Late Edition dark mode").

## Mode B — new UI in an existing project

- Build in the project's existing stack, router, and conventions. Don't introduce new frameworks.
- Copy [base.scoped.css](base.scoped.css) into the project as `editorial-broadsheet.css` unchanged. With Tailwind v4, import into a layer: `@import "./editorial-broadsheet.css" layer(components);`.
- Wrap the new UI in `<div class="eb" data-eb-root data-format="scroll">` (or `"edition"`). Verify host pages' computed styles before and after — nothing outside `.eb` may change.
- For Tailwind or shadcn/ui, follow [references/tailwind-shadcn.md](references/tailwind-shadcn.md).

## Mode C — redesign an existing UI

1. Inventory every route, component, piece of copy, handler, form, and test selector (`data-testid`, `aria-label`) — all must survive.
2. Strip the old generic look across the entire repo: search for `rounded-`, `shadow-`, `bg-gradient`, `backdrop-blur`, `blur-`, `linear-gradient`, `border-radius`, decorative emoji icons (✨ 🚀 🎉). Replace emoji with typographic numerals (`01`, `02`), hairlines, or crisp editorial labels.
3. Copy [base.layered.css](base.layered.css) as `editorial-broadsheet.css` and import it right after `@import "tailwindcss";` (or globally in non-Tailwind apps), replacing conflicting `:root` tokens.
4. Restyle shared primitives first (layout/folio, typography, buttons, tables, drawers), then assemble pages into broadsheet spreads. Run build, lint, type-check, and tests afterward.

## Pick a direction first

Before building a full site or redesign, generate **3 distinct self-contained mockups** (`directions/a.html`, `b.html`, `c.html` — in Mode B/C put them in `.eb-directions/` outside the app source tree) using the real copy from the request. Each mockup inlines [base.css](base.css) and shows the **masthead/header plus one full broadsheet lead spread**, differing in **grid structure, font pairing, rule density, surface warmth, and accent** — never just a color swap.

Pick the 3 best-fitting directions from this set (or tailor one):

- **Chimera** *(Contemporary Red Broadsheet)*: Warm archival newsprint (`#F5F3EE`), vermilion `#BE3B32` section bars & red-flanked banners, ear-box masthead + barcode, cool grey rail boxes (`#E4E2DC`), inverted vermilion feature band, monochrome silver-gelatin plates.
- **Gazette** *(Archival Literary Broadsheet)*: Ivory rag paper (`#F7F3E8`), deep forest ink `#1D4B3A` (or Prussian navy `#1B3B5F`), double-hairline Victorian rules, centered classic nameplate, dense 4-column front page, restrained italic pull-quotes, zero solid color slabs.
- **Monograph** *(Swiss Exhibition Broadsheet)*: Stark gallery bone (`#FAFAFA`), pure black + signal international orange `#D64218`, bold grotesque headlines (`Inter` 800 / `Syne`) paired with serif body, asymmetric gallery white space, numbered marginalia captions.
- **Chronicle** *(Data Journalism & Ledger)*: Cool crisp paper (`#F1F2EE`), slate-cobalt `#1D4976`, front page led by SVG charts, stat ledgers, tabular comparison tables, and `01`–`09` numbered evidence cards.
- **Tabloid** *(Bold Weekend Supplement)*: High-contrast poster front page, heavy `3px`–`4px` rules, massive 12-column display headline, bold black-on-ochre (`#D49B1A`) or vermilion headline strips, oversized pull-quotes.
- **Late Edition** *(Nocturnal Ink Broadsheet)*: Defaults to `[data-theme="dark"]` charcoal press ink (`#151514`), warm bone serif type (`#F1EFE8`), lifted vermilion `#DF564C` rules, high-contrast monochrome photography — built for night reading, film/music journals, and developer manifestos.

Write `directions/index.html` with three side-by-side labelled `<iframe>`s (800px tall, collapsing to 1 column below 1100px), open it in a browser if available (serving via `python3 -m http.server` if local iframes are blocked), and ask one question: *"Which direction?"* Accept combinations (*"A's grid with C's typography"*), then build the full site from the chosen file.

## The Editorial Broadsheet Grammar

**Paper & Ink** — Never harsh `#FFFFFF` + `#000000` by default unless using the *Monograph* direction. Anchor on warm archival newsprint (`--paper: #F5F3EE`) + rich press charcoal (`--ink: #141413`) + cool neutral grey rail tint (`--paper-tint: #E4E2DC`) + **one surgical accent** (`--accent: #BE3B32`). Flat ink on paper only: **zero gradients, zero blur, zero glassmorphism, zero rounded corners (`--radius: 0`)**.

**Rules & Hairline Grid** — Structure comes from **1px hairline rules (`--rule-hair`)**, crisp `1px` black structural rules (`--rule`), and surgical `4px` accent bars — *not* floating drop-shadow cards. Use `.eb-grid` (12 columns) with `.eb-ruled-left` / `.eb-ruled-right` to separate primary leads (`.span-8`) from tinted secondary rails (`.span-4`).

**Typography** — Contrast **authoritative serif display** (`Playfair Display` 700–900, tight tracking, `text-wrap: balance`) with **high-legibility editorial serif body** (`Source Serif 4`, `0.95–1rem`, `1.56` leading), **sharp uppercase sans kickers** (`Inter` 700), and **tabular mono folios & data** (`IBM Plex Mono`, `font-variant-numeric: tabular-nums`).
- Flowing multi-column prose (`.eb-cols-2`, `.eb-cols-3`, `.eb-cols-4`) MUST collapse gracefully (`4 → 2 → 1` at tablet/mobile — `base.css` handles this).
- Use `.eb-dropcap` sparingly: once per major article opening, never on short briefs or Q&A answers.
- Use `.eb-pullquote` (`break-inside: avoid`) to break up long columns cleanly.

**Signature Spreads (build whole pages from these rhythms):**
1. **Front Page Sheet**: `.eb-masthead` (black `.eb-ear-box`, giant `.eb-nameplate`, right `.eb-meta-box` + `.eb-barcode`) → 3-up `.eb-skybox` teaser strip → `.eb-grid` with `.span-8` lead story (`.eb-section-bar`, `.eb-headline-xl`, `.eb-deck`, `.eb-plate.eb-mono`, `.eb-cols-3`/`.eb-cols-4` with `.eb-dropcap` and `.eb-pullquote`) + `.span-4.eb-ruled-left` right rail (`.eb-rail-box` secondary feature + `.eb-utility-card` solid vermilion status/weather/CTA box).
2. **Feature & Interview Sheet**: `.eb-sheet-folio` → red-flanked `.eb-banner` (*featuring*) → `.span-4` tall portrait + `.span-8` `.eb-qa` multi-column Q&A interview → full-width `.eb-band-accent` **inverted vermilion feature spread** (white serif headline + white drop-cap columns + charcoal black pull-quote + right portrait).
3. **Timeline & Data Journalism Sheet**: `.eb-sheet-folio` → red-flanked `.eb-banner` (*timeline*) → `.span-8` `.eb-index-grid` (`01`–`09` tinted cards with vermilion corner `.eb-index-num` tabs) + `.span-4.eb-ruled-left` data sidebar (`.eb-stamp-box` + `.eb-hbar-list` stacked bars + `.eb-pie-wrap` inline SVG pie chart) → bottom full-width `.eb-chronology` red 12-slot timeline band.

**Imagery** — Photographs sit inside crisp square `.eb-plate` frames with hairline borders and `.eb-figcaption` + `.eb-credit`. Apply `.eb-mono` for timeless silver-gelatin print cohesion (optionally `.eb-plate-reveal` to warm into color on hover). Never use stock clip-art or broken placeholder URLs; if real photography isn't supplied, generate crisp editorial SVG diagrams, archival halftones, or geometric specimen plates.

## Accessibility & Late Edition Dark Mode (non-negotiable)

- **Contrast**: Body text ≥ 4.5:1, large text ≥ 3:1. `--accent` (`#BE3B32`) passes AA against both `--accent-ink` (`#FAF9F6`, 5.4:1) and `--paper` (`#F5F3EE`, 4.9:1). On `--paper-tint` (`#E4E2DC`), use `--accent-dark` (`#972820`) for small accent text. Never put light grey below `#5F5D58` on light paper.
- **Focus & Semantics**: Visible `2.5px` cobalt focus ring (`*:focus-visible`), one `<h1>` per page (or masthead nameplate), proper heading hierarchy, `<figure>`/`<figcaption>`, `alt` text on all meaningful plates, `.skip-link`, and native `<dialog>` for continuation drawers.
- **Motion & Print**: `prefers-reduced-motion` disables 3D sheet-turn and drawer animations (`base.css` + `edition.js` enforce this). `@media print` automatically expands all sheets cleanly with page breaks.
- **Late Edition (Dark Mode)**: Put this tiny script in `<head>` before body paints to prevent flash:
  ```html
  <script>
  { let t; try { t = localStorage.getItem('eb-theme'); } catch {}
    document.documentElement.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  </script>
  ```
  In Mode B, set `data-theme` on the `.eb` root element instead of `<html>`.

## Done Checklist

- [ ] Correct CSS asset in place (A: `base.css` inlined; B: `base.scoped.css` wrapped in `.eb`, host app untouched; C: `base.layered.css` imported, old-look grep clean, tests pass).
- [ ] Square corners (`--radius: 0`), flat ink-on-paper fills, hairline column rules, 1 surgical accent (no gradients, blur, or floating drop-shadow SaaS cards).
- [ ] At least two distinct editorial spread patterns used (e.g., Front Page + Inverted Feature Band or Index Grid + Data Journalism) so the page reads like a real publication, not a generic blog.
- [ ] Every text/background pair passes WCAG AA; focus rings visible; skip link and semantic landmarks present.
- [ ] Edition mode (if enabled): sheet-turn animations smooth, keyboard `←`/`→` and swipe work, URL hash syncs, `prefers-reduced-motion` respected.
- [ ] Clean at `375px` mobile: zero horizontal overflow, multi-column prose collapses to 1 column, hairline vertical rules convert to horizontal dividers, masthead stacks gracefully.
- [ ] Clean print preview (`@media print` hides interactive chrome and prints every sheet).
