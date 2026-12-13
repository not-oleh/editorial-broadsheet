# Tailwind & shadcn/ui Integration

Load this reference when building in Mode B (scoped `.eb`) or Mode C (layered full redesign) inside a Tailwind CSS v3/v4 or shadcn/ui project.

## Tailwind v4 (`@theme` tokens)

Place right after `@import "tailwindcss";` and `@import "./editorial-broadsheet.css";` (Mode C) or `@import "./editorial-broadsheet.css" layer(components);` (Mode B):

```css
@theme inline {
  --color-paper: var(--paper);
  --color-paper-bright: var(--paper-bright);
  --color-paper-tint: var(--paper-tint);
  --color-paper-cream: var(--paper-cream);
  --color-ink: var(--ink);
  --color-ink-2: var(--ink-2);
  --color-ink-muted: var(--ink-muted);
  --color-rule: var(--rule);
  --color-rule-hair: var(--rule-hair);
  --color-accent: var(--accent);
  --color-accent-dark: var(--accent-dark);
  --color-accent-band: var(--accent-band);
  --color-accent-ink: var(--accent-ink);

  --font-masthead: var(--font-masthead);
  --font-display: var(--font-display);
  --font-body: var(--font-body);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);

  --radius-none: 0px;
  --radius-sm: 0px;
  --radius-md: 0px;
  --radius-lg: 0px;
}
```

## Tailwind v3 (`tailwind.config.ts`)

```ts
export default {
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        "paper-bright": "var(--paper-bright)",
        "paper-tint": "var(--paper-tint)",
        ink: "var(--ink)",
        "ink-muted": "var(--ink-muted)",
        rule: "var(--rule)",
        "rule-hair": "var(--rule-hair)",
        accent: "var(--accent)",
        "accent-ink": "var(--accent-ink)",
      },
      fontFamily: {
        masthead: ["var(--font-masthead)"],
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        DEFAULT: "0px",
        sm: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
      },
    },
  },
};
```

## shadcn/ui Mode C (`globals.css` semantic remap)

Remap shadcn's CSS variables directly to Editorial Broadsheet tokens so existing `Button`, `Card`, `Dialog`, `Table`, `Input`, and `Tabs` components inherit print-grade newsprint styling automatically:

```css
:root {
  --background: var(--paper);
  --foreground: var(--ink);
  --card: var(--paper-bright);
  --card-foreground: var(--ink);
  --popover: var(--paper-bright);
  --popover-foreground: var(--ink);
  --primary: var(--ink);
  --primary-foreground: var(--ink-inv);
  --secondary: var(--paper-tint);
  --secondary-foreground: var(--ink);
  --muted: var(--paper-tint);
  --muted-foreground: var(--ink-muted);
  --accent: var(--accent);
  --accent-foreground: var(--accent-ink);
  --destructive: var(--accent-dark);
  --destructive-foreground: var(--accent-ink);
  --border: var(--rule-hair);
  --input: var(--rule);
  --ring: var(--focus);
  --radius: 0rem;
}
```

## Next.js Fonts (`app/layout.tsx`)

```tsx
import { Playfair_Display, Source_Serif_4, Inter, IBM_Plex_Mono } from "next/font/google";

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["700", "800", "900"], style: ["normal", "italic"], variable: "--font-display" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], weight: ["400", "600", "700"], style: ["normal", "italic"], variable: "--font-body" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono" });

// Attach `${playfair.variable} ${sourceSerif.variable} ${inter.variable} ${plexMono.variable}` to <html>
// and alias `--font-masthead: var(--font-display);` in globals.css.
```

## Restyling shadcn Primitives Checklist

- **Button**: `rounded-none border border-[var(--rule)] font-mono uppercase tracking-wider text-xs shadow-none` — invert fill (`bg-[var(--ink)] text-[var(--ink-inv)]`) on hover.
- **Card**: Remove `rounded-xl shadow-sm`; use flat `bg-[var(--paper-tint)] border-y border-[var(--rule-hair)]` or hairline column framing instead of floating white boxes.
- **Table**: Map onto `.eb-ledger` — `border-y-2 border-[var(--rule)]`, uppercase mono `<th>`, `tabular-nums` right-aligned numeric cells.
- **Dialog / Sheet**: Use `.eb-drawer` square-edged right-side slide-over with `border-l-[3px] border-[var(--rule)]`.
