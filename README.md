<p align="center">
  <img src="assets/hero.svg" alt="EDITORIAL BROADSHEET — A Claude Code skill for print-grade newspaper websites, data journalism spreads, and animated multi-sheet editions." width="100%" />
</p>

<p align="center">
  <a href=".claude-plugin/plugin.json"><img src="https://img.shields.io/badge/VERSION-1.0.0-BE3B32?style=flat-square&labelColor=141413" alt="Version 1.0.0" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/LICENSE-MIT-1D4B3A?style=flat-square&labelColor=141413" alt="MIT License" /></a>
  <a href="https://github.com/not-oleh/editorial-broadsheet/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/not-oleh/editorial-broadsheet/check.yml?branch=main&style=flat-square&label=CSS%20SYNC&labelColor=141413&color=1D4976" alt="CSS Sync CI" /></a>
  <a href="examples/meridian/"><img src="https://img.shields.io/badge/DEMO-MERIDIAN%20ISSUE%20%2315-D64218?style=flat-square&labelColor=141413" alt="Meridian Demo" /></a>
</p>

<p align="center">
  <strong><a href="https://not-oleh.github.io/editorial-broadsheet/examples/meridian/">LIVE DEMO</a></strong> &nbsp;■&nbsp;
  <strong><a href="#01--install">INSTALL</a></strong> &nbsp;■&nbsp;
  <strong><a href="#02--dual-reading-formats">FORMATS</a></strong> &nbsp;■&nbsp;
  <strong><a href="#03--three-integration-modes">THREE MODES</a></strong> &nbsp;■&nbsp;
  <strong><a href="#04--pick-a-direction-first">DIRECTIONS</a></strong> &nbsp;■&nbsp;
  <strong><a href="#05--the-grammar">THE GRAMMAR</a></strong> &nbsp;■&nbsp;
  <strong><a href="#06--whats-inside">WHAT'S INSIDE</a></strong>
</p>

---

Ask Claude for a website, publication, portfolio, annual report, or data-journalism hub and get **real print-grade Editorial Broadsheet craft**: warm archival newsprint, 12-column hairline grids, ear-box mastheads, multi-column serif typography with optical drop caps, red-flanked section banners, inverted vermilion feature spreads, zero-dependency SVG charts, native `@media print` stylesheets, and an optional **Multi-Sheet Edition** reading mode with 3D paper-turn animations.

> **Authority over decoration, typographic hierarchy over card bloat, hairline structure over heavy boxes.**

---

## `01 — INSTALL`

### Claude Code Plugin (recommended)

```bash
/plugin marketplace add not-oleh/editorial-broadsheet
```

```bash
/plugin install editorial-broadsheet@editorial-broadsheet
```

Start a new session and you are ready to go.

### Any Coding Agent (Codex, Cursor, Gemini CLI, Copilot, Windsurf, …)

```bash
npx skills add not-oleh/editorial-broadsheet
```

<details>
<summary><strong>Other install methods (manual skill folder &amp; Claude.ai)</strong></summary>

<br />

- **Without the plugin system:** copy [`skills/editorial-broadsheet/`](skills/editorial-broadsheet/) into `~/.claude/skills/` (all projects) or `.claude/skills/` inside a single project (or your agent's skills folder).
- **Claude.ai (web &amp; desktop chat):** zip the `skills/editorial-broadsheet/` folder and upload it under **Settings → Capabilities → Skills**.

</details>

---

## `02 — DUAL READING FORMATS`

Editorial Broadsheet separates **visual aesthetic** from **reading mechanics**, supporting both real-world scrollable sites and interactive multi-sheet digital magazines out of the box:

<p align="center">
  <img src="assets/formats.svg" alt="Format 01 Continuous Broadsheet scroll mode and Format 02 Multi-Sheet Edition animated page-turn mode" width="100%" />
</p>

| Format | Best for | Included interactions |
| :--- | :--- | :--- |
| **Continuous Broadsheet** *(default)* | Portfolios, product launches, essays, changelogs, SaaS hubs, docs | Stacked `.eb-sheet` spreads, sticky running folio (`.eb-folio`) tracking active section via `IntersectionObserver`, and slide-over `<dialog>` continuation drawers (*"continued on page 04 →"*). |
| **Multi-Sheet Edition** *(opt-in / toggleable)* | Digital magazines, annual reports, pitch issues, case-study monographs | Real-life **finger-driven paper-curl physics** (diagonal fold reflection revealing the reverse newsprint back with faint ink bleed-through, cylindrical sheen, dual cast shadows, hover corner dog-ear peel, live mouse/touch corner dragging, `←` / `→` keyboard turns, URL hash sync, and `prefers-reduced-motion` instant fallback). |

Both formats share a native **`@media print`** stylesheet—pressing `⌘P` / `Ctrl+P` expands every sheet with clean page breaks and hides interactive chrome.

---

## `03 — THREE INTEGRATION MODES`

Invoke the skill directly — or ask for *"an editorial broadsheet site for my annual engineering report"* and it triggers automatically:

```text
/editorial-broadsheet:editorial-broadsheet annual research report on local-first software
```

Before writing a line of code, Claude inspects your workspace (`package.json`, framework configs, stylesheets, routes) and selects one of three modes:

<p align="center">
  <img src="assets/modes.svg" alt="Mode A Standalone Site, Mode B Scoped UI in Existing Project, Mode C Full Layered Redesign" width="100%" />
</p>

| Mode | When it triggers | What Claude builds |
| :--- | :--- | :--- |
| **A. Standalone site** | Empty folder or no existing UI stack | Self-contained `index.html` with [`base.css`](skills/editorial-broadsheet/base.css) + [`edition.js`](skills/editorial-broadsheet/edition.js) inlined and Google Fonts. Zero build step. |
| **B. Scoped UI in existing app** | Existing framework (Next.js, Vite, Vue, Django, Rails) with a new editorial route/report | Builds inside your stack using [`base.scoped.css`](skills/editorial-broadsheet/base.scoped.css) (`@scope (.eb)`) wrapped in `<div class="eb">`. Existing pages never change. |
| **C. Full redesign in place** | Existing generic/AI-looking UI to transform | Keeps routes, copy, handlers, and tests intact; strips rounded blobs, gradients, and blur; imports [`base.layered.css`](skills/editorial-broadsheet/base.layered.css) (`@layer base` / `@layer components`) so Tailwind utilities still win. |

---

## `04 — PICK A DIRECTION FIRST`

For new sites and full redesigns, Claude builds **three distinct self-contained mockups** (`directions/a.html`, `b.html`, `c.html`) using your real copy, presents them side by side in `directions/index.html`, and lets you choose (or remix) before building the complete edition.

<p align="center">
  <img src="assets/directions.svg" alt="Six built-in editorial directions: Chimera, Gazette, Monograph, Chronicle, Tabloid, and Late Edition" width="100%" />
</p>

Each direction changes **grid architecture, typeface pairing, rule density, surface warmth, and accent** — never just a color swap. Here is the real 3-up picker from our flagship **Meridian** example ([`examples/meridian/directions/`](examples/meridian/directions/)):

<p align="center">
  <img src="assets/directions-preview.png" alt="Meridian directions picker showing Direction A Chimera, Direction B Gazette, and Direction C Monograph side by side" width="100%" />
</p>

> **[Open the live 3-sheet Meridian demo](https://not-oleh.github.io/editorial-broadsheet/examples/meridian/)** (try switching **Scroll ↔ Edition**, pressing `←` / `→`, toggling **Late Ed.** dark mode, opening *"continued on page 04 →"*, and pressing Print) and **[the 3-up directions picker](https://not-oleh.github.io/editorial-broadsheet/examples/meridian/directions/)**.

---

## `05 — THE GRAMMAR`

Every component in [`base.css`](skills/editorial-broadsheet/base.css) obeys strict print-editorial tokens — zero gradients, zero blur, zero rounded pill cards, zero chart junk.

<p align="center">
  <img src="assets/grammar.svg" alt="Editorial Broadsheet Grammar Specimen: newsprint palette, hairline rules, typographic contrast, and zero-dependency SVG charts" width="100%" />
</p>

### The rules in one breath

| Rule | Spec |
| :--- | :--- |
| **Paper & Ink** | Archival newsprint `#F5F3EE` + press ink `#141413` + cool grey rail tint `#E4E2DC` + **1 surgical vermilion accent** `#BE3B32` (plus *Late Edition* dark mode `#151514`) |
| **Hairline Grid** | 12-column `.eb-grid` with `1px` `--rule-hair` dividers, `1px` `--rule` structural bounds, and `4px` vermilion section bars |
| **Corners & Depth** | `border-radius: 0` everywhere · flat ink on paper · subtle sheet shadow only on outer `.eb-desk` desktop canvas |
| **Typography** | `Playfair Display` 700–900 masthead & display (`text-wrap: balance`) · `Source Serif 4` multi-column prose + 3-line `.eb-dropcap` · `Inter` kickers · `IBM Plex Mono` tabular folios & data |
| **Signature Spreads** | Front Page (ear-box masthead + barcode + 3-up skybox + lead + grey rail + vermilion utility box) · Featuring (red-flanked banner + 4-col Q&A + **inverted vermilion feature band**) · Timeline (`01`–`09` numbered index grid + data sidebar + 12-month red chronology band) |
| **Data Journalism** | Zero-dependency CSS stacked proportion bars (`.eb-hbar-list`), annotated inline SVG pie charts (`.eb-pie-wrap`), hairline `.eb-ledger` tables, and `.eb-chronology` strips |
| **Accessibility** | Every text/surface pair passes WCAG AA (`#BE3B32` passes 5.4:1 with white and 4.9:1 on newsprint) · `2.5px` cobalt focus ring · semantic `<dialog>` drawers · `prefers-reduced-motion` · `375px` mobile collapse |

---

## `06 — WHAT'S INSIDE`

| File | What it is |
| :--- | :--- |
| [`skills/editorial-broadsheet/SKILL.md`](skills/editorial-broadsheet/SKILL.md) | Complete agent rulebook: mode & format selection, 3-direction picker, broadsheet grammar, accessibility, and done checklist |
| [`skills/editorial-broadsheet/base.css`](skills/editorial-broadsheet/base.css) | Full print-grid CSS engine: mastheads, skyboxes, red-flanked banners, multi-column prose, drop caps, inverted feature bands, `01`–`09` grids, data journalism, drawers, 3D sheet turns, Late Edition dark mode, and `@media print` |
| [`skills/editorial-broadsheet/edition.js`](skills/editorial-broadsheet/edition.js) | Zero-dependency (~3.5 KB) controller for Scroll ↔ Edition sheet turns, live running folio, keyboard/swipe nav, hash sync, drawers, and theme toggle |
| [`skills/editorial-broadsheet/base.scoped.css`](skills/editorial-broadsheet/base.scoped.css) | Generated `@scope (.eb)` build for Mode B via [`scripts/build-scoped.sh`](scripts/build-scoped.sh) |
| [`skills/editorial-broadsheet/base.layered.css`](skills/editorial-broadsheet/base.layered.css) | Generated `@layer base` / `@layer components` build for Mode C via [`scripts/build-layered.sh`](scripts/build-layered.sh) |
| [`skills/editorial-broadsheet/references/`](skills/editorial-broadsheet/references/) | Progressive-disclosure guides: [`tailwind-shadcn.md`](skills/editorial-broadsheet/references/tailwind-shadcn.md), [`data-journalism.md`](skills/editorial-broadsheet/references/data-journalism.md), and [`edition-mechanics.md`](skills/editorial-broadsheet/references/edition-mechanics.md) |
| [`scripts/check-css.sh`](scripts/check-css.sh) | CI sync verification ensuring scoped, layered, and inlined example copies never drift from `base.css` or `edition.js` |
| [`examples/meridian/`](examples/meridian/) | Flagship interactive 3-sheet publication (**Meridian Issue #15**) + 3-up directions picker in [`examples/meridian/directions/`](examples/meridian/directions/) |

<details>
<summary><strong>Editing base.css &amp; running CSS sync checks</strong></summary>

<br />

`base.scoped.css` and `base.layered.css` are generated from `skills/editorial-broadsheet/base.css`. After any change, regenerate and verify:

```bash
sh scripts/build-scoped.sh
sh scripts/build-layered.sh
sh scripts/check-css.sh
```

</details>

---

## `07 — LICENSE`

MIT — see [`LICENSE`](LICENSE).

<p align="center">
  <img src="assets/footer.svg" alt="EDITORIAL BROADSHEET — Authority over decoration. Hairline structure over card bloat. MIT License." width="100%" />
</p>
