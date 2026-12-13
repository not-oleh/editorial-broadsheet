# Multi-Sheet Edition Mechanics, Drawers & Print CSS

Load this reference when building a multi-sheet publication, annual report, or interactive broadsheet with animated page turns and continuation drawers.

## Required DOM Contract for `edition.js`

`edition.js` is zero-dependency (~3.5 KB) and activates automatically when `.eb-sheet` elements exist.

```html
<html lang="en" data-eb-root data-format="scroll"> <!-- or data-format="edition" -->
<body class="eb-desk">
  <a class="skip-link" href="#main-stage">Skip to edition</a>

  <!-- Sticky running folio -->
  <header class="eb-folio" role="banner">
    <div class="eb-folio-inner">
      <div class="eb-folio-left">
        <span class="eb-folio-page" data-eb-folio-page>01</span>
        <span class="eb-folio-sep">|</span>
        <span>ISSUE #15</span>
        <span class="eb-folio-sep">|</span>
        <span data-eb-folio-section>Front Page</span>
      </div>
      <div class="eb-folio-center">MERIDIAN · FRIDAY 13 DEC 2026</div>
      <div class="eb-folio-controls">
        <div class="eb-segmented" role="group" aria-label="Reading format">
          <button type="button" data-eb-set-format="scroll" aria-pressed="true">Scroll</button>
          <button type="button" data-eb-set-format="edition" aria-pressed="false">Edition</button>
        </div>
        <button type="button" class="eb-folio-btn" data-eb-toggle-theme aria-pressed="false">Late Ed.</button>
      </div>
    </div>
  </header>

  <!-- Broadsheet stage -->
  <main id="main-stage" class="eb-stage">
    <article id="sheet-front" class="eb-sheet eb-grain" data-page="01" data-title="Front Page">...</article>
    <article id="sheet-featuring" class="eb-sheet eb-grain" data-page="02" data-title="Featuring">...</article>
    <article id="sheet-timeline" class="eb-sheet eb-grain" data-page="03" data-title="Timeline">...</article>
  </main>

  <!-- Floating Edition Navigator (auto-hidden in Scroll mode, visible in Edition mode) -->
  <nav class="eb-edition-nav" aria-label="Edition sheets">
    <button type="button" class="eb-edition-step" data-eb-prev>← <span>Prev</span></button>
    <div class="eb-edition-tabs" data-eb-tabs></div>
    <button type="button" class="eb-edition-step" data-eb-next><span>Next</span> →</button>
  </nav>
</body>
```

## Sheet Jump Links

Any link or skybox refer with `data-eb-jump="sheet-featuring"` (matching a sheet's `id`, `data-page`, or zero-based index) works in **both** formats:
- In **Scroll mode**, it smoothly scrolls to that sheet.
- In **Edition mode**, it triggers the animated 3D sheet turn directly to that sheet and updates the URL hash.

## Continuation Drawers (`<dialog class="eb-drawer">`)

Use native `<dialog>` for *"continued on page 04 →"* stories so front-page briefs stay dense and scannable while full dispatches remain one click away:

```html
<a href="#dispatch-lead" data-eb-open-drawer="dispatch-lead">continued on page 04 →</a>

<dialog id="dispatch-lead" class="eb-drawer" aria-labelledby="dispatch-lead-title">
  <div class="eb-drawer-head">
    <span class="eb-kicker" style="margin:0">Page 04 · Continuation</span>
    <button type="button" class="eb-folio-btn" data-eb-close-drawer>✕ Close</button>
  </div>
  <div class="eb-drawer-body">
    <h2 id="dispatch-lead-title" class="eb-headline-lg">Full Dispatch Title</h2>
    <div class="eb-cols-2">
      <p class="eb-dropcap">Full continuation copy...</p>
    </div>
  </div>
</dialog>
```

## Real-Life Paper-Curl Physics & Motion Discipline

- **Physical Finger Page Turn**: Turning a sheet uses real Euclidean fold-line geometry (`clip-path` half-plane slicing + exact geometric reflection across the moving diagonal fold) — never a fade-in/fade-out crossfade.
  - The destination sheet sits crisp and flat underneath (`opacity: 1`) and is progressively uncovered as the top sheet curls away.
  - The lifted flap renders the **reverse newsprint back-of-paper** with faint mirrored ghost ink bleed-through (`opacity: 0.11`), a cylindrical curved paper highlight & crease sheen (`.eb-curl-sheen`), a 3D drop shadow cast onto the unturned page, and a moving cast shadow sweeping across the revealed page underneath.
- **Interactive Corner Dog-Ear & Live Finger Drag**: In Edition mode, hovering the bottom-right (or bottom-left) corner gently lifts the corner of the paper to preview the next/previous sheet; grabbing and dragging with mouse or touch lets the reader literally pull the paper corner in real time (clamped to the physical left spine arc) and either flick/release past 24% to complete the turn or let it spring smoothly back.
- **No trapped scrollbars**: Active sheets stay in normal document flow (`display: block`), so tall spreads scroll naturally with the browser viewport.
- **Reduced motion**: Under `prefers-reduced-motion: reduce`, `edition.js` hides the corner peel zones and swaps sheets immediately without animation, and CSS suppresses drawer slide animations.
- **Keyboard & touch**: `ArrowLeft` / `ArrowRight` trigger the full 860ms arched paper-turn sweep in Edition mode (automatically ignored when focus is inside inputs or open `<dialog>`s), alongside corner dragging and horizontal touch swipe.
- **Native print (`@media print`)**: Automatically reveals all sheets even when in Edition mode, hides interactive folio/nav/corner chrome, and inserts clean `break-after: page` between broadsheets.
