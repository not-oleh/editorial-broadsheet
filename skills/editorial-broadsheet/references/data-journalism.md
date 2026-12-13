# Editorial Data Journalism & Charts

Editorial Broadsheet charts obey **print data journalism discipline** (Tufte / Economist / Chimera): zero 3D bevels, zero gradients, zero hover-only mystery tooltips, zero chart junk. Every figure is rendered directly in clean HTML/CSS or semantic inline SVG using only `--ink`, `--accent`, `--paper-tint`, and `--rule-hair` with `font-variant-numeric: tabular-nums`.

## 1. Horizontal Stacked / Proportion Bar Chart (`.eb-hbar-list`)

Ideal for workforce splits, survey breakdowns, budget allocations, and latency comparisons (modeled directly on the Chimera timeline sidebar).

```html
<div class="eb-chart">
  <h3 class="eb-chart-title">Distribution by Category, 2026</h3>
  <p class="eb-chart-sub">Share of respondents adopting local-first tools vs. cloud defaults (n = 8,420).</p>
  <div class="eb-hbar-list" role="list" aria-label="Adoption by category">
    <div class="eb-hbar-row" role="listitem">
      <div class="eb-hbar-label">Engineering<small>3,210 teams</small></div>
      <div class="eb-hbar-track">
        <span class="eb-hbar-fill" style="width: 64%">64%</span>
        <span class="eb-hbar-rest">36%</span>
      </div>
    </div>
    <div class="eb-hbar-row" role="listitem">
      <div class="eb-hbar-label">Publishing<small>1,840 teams</small></div>
      <div class="eb-hbar-track">
        <span class="eb-hbar-fill" style="width: 48%">48%</span>
        <span class="eb-hbar-rest">52%</span>
      </div>
    </div>
  </div>
  <div class="eb-legend">
    <span><i class="eb-legend-swatch" style="background: var(--accent)"></i>Local-first</span>
    <span><i class="eb-legend-swatch" style="background: var(--ink)"></i>Cloud-hosted</span>
  </div>
</div>
```

## 2. Annotated Inline SVG Editorial Pie Chart (`.eb-pie-wrap`)

Use a single vermilion-ink palette with thin `1px` crisp ink separators between slices (`stroke="var(--ink)" stroke-width="0.9"`), outer leader lines, and clear accessible `<title>` + `<desc>` elements. Avoid rainbow palettes — differentiate slices with 3–4 stepped vermilion/terracotta/ink tones or uniform vermilion with crisp hairline wedges and direct percentage labels.

**Math helper for exact SVG pie slices** (center `(cx, cy)`, radius `r`, angles in degrees starting at `-90` top):
- Point on circle: `x = cx + r * cos(deg * PI / 180)`, `y = cy + r * sin(deg * PI / 180)`
- Path from `a1` to `a2`: `M cx cy L x1 y1 A r r 0 largeArc 1 x2 y2 Z` where `largeArc = (a2 - a1) > 180 ? 1 : 0`.
- Place percentage labels inside slices at radius `0.66 * r` (for slices ≥ 12%) and category labels outside at `1.22 * r` with hairline leader ticks.

## 3. 12-Slot Chronology Band (`.eb-chronology`)

Full-width inverted vermilion horizontal timeline strip at the foot of a spread (modeled on Chimera's `1920 timeline`):

```html
<section class="eb-chronology" aria-label="Annual chronology">
  <div class="eb-chronology-head">
    <span>2026 Chronology</span>
    <span>12 Milestones →</span>
  </div>
  <ol class="eb-chronology-track">
    <li class="eb-chronology-item">
      <span class="eb-chronology-month">January</span>
      Initial draft specification published.
    </li>
    <!-- ... up to 12 items -->
  </ol>
</section>
```

## 4. Hairline Editorial Ledger (`.eb-ledger`)

Always wrap tables in `.eb-ledger-wrap` for clean mobile scroll, right-align numeric columns with `.num`, and use uppercase mono headers.

```html
<div class="eb-ledger-wrap">
  <table class="eb-ledger">
    <thead>
      <tr><th>Edition</th><th>Format</th><th class="num">Latency</th><th class="num">Payload</th></tr>
    </thead>
    <tbody>
      <tr><td>Morning Print</td><td>Static HTML</td><td class="num">14 ms</td><td class="num">38 KB</td></tr>
      <tr><td>SPA Baseline</td><td>Client Bundle</td><td class="num">620 ms</td><td class="num">1.4 MB</td></tr>
    </tbody>
  </table>
</div>
```

## Data Journalism Rules

1. **Always cite unit, sample size, and period** in `.eb-chart-sub`.
2. **Never rely on hover tooltips** to reveal core numbers — print values directly on or next to bars/slices.
3. **Never distort axes** — bar charts start at `0%`.
4. **Accessible semantics**: include `role="img"` + `aria-label` (or `<title>`) on every SVG chart, or provide an adjacent screen-reader summary.
