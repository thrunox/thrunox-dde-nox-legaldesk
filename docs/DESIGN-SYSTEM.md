# Thrunox DDE & NOX LegalDesk Design System v2.0

**Art Direction:** *Premium legal infrastructure. Calm, precise, action-first.*  
Grounded in verified Thrunox corporate styling (`#14212b` Deep Navy, `#eef0f2` Titanium Workspace, `#eac47b`/`#c89641` Crown Gold, `#0d7a72` Trust Teal) and aligned to Master Prompt v2.0.

---

## 1. Semantic CSS Design Tokens

All shared stylesheets (`shared/tokens.css` target for Phase 1) normalize onto one semantic layer:

```css
:root {
  /* Surfaces & Canvas */
  --bg-canvas: #eef0f2;            /* Light workspace backdrop */
  --bg-subtle: #f8fafc;            /* Secondary form trays & drawers */
  --bg-surface: #ffffff;           /* Elevated cards & panels */
  --bg-navy: #14212b;              /* Flagship dark sections & app header/sidebar */
  --bg-navy-elevated: #182331;     /* Dark cards & navigation dropdowns */

  /* Typography & Ink */
  --ink-primary: #172b40;          /* Headings & strong body text */
  --ink-body: #192331;             /* Standard body text */
  --ink-muted: #475668;            /* Captions, helper text, metadata (7.1:1 on white) */
  --ink-on-dark: #f8fafc;          /* Primary ink inside navy cards */
  --ink-on-dark-muted: #cbd5e1;    /* Secondary copy inside navy surfaces */

  /* Borders & Focus */
  --border-default: #d4d9de;       /* Primary hairline border (border-first UI) */
  --border-strong: #9ca8b2;        /* Input control borders (>= 3:1 UI contrast) */
  --border-gold: #c89641;          /* 4px signature top accents & selected highlight */
  --focus-ring: #3c86c6;           /* High-visibility 3px keyboard focus outline */

  /* Brand Actions & Status */
  --action-gold: #eac47b;          /* Primary executive CTA background */
  --action-gold-hover: #f2d59a;    /* Hover tint */
  --action-gold-ink: #221d16;      /* Dark ink on gold CTA (11.6:1 contrast) */
  --accent-gold-text: #896022;     /* Safe AA gold-brown text link on white (5.0:1) */
  --accent-teal: #0d7a72;          /* Device-local NOX privacy indicator (5.3:1 on white) */
  --accent-teal-soft: #e8f5f3;     /* Privacy pill fill */

  /* Semantic Feedback (WCAG AA Checked) */
  --status-success: #16794c;
  --status-success-bg: #ecfdf5;
  --status-warning: #946200;
  --status-warning-bg: #fffbeb;
  --status-error: #b42318;
  --status-error-bg: #fef2f2;

  /* Spacing (8px Base Rhythm) */
  --space-1: 4px;                  /* Fine component icon alignment only */
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* Radii & Elevation */
  --radius-sm: 6px;
  --radius-md: 10px;               /* Buttons & inputs (8-10px) */
  --radius-lg: 12px;               /* Cards (10-12px primary) */
  --radius-xl: 16px;               /* Split containers */
  --shadow-card: 0 2px 10px -2px rgba(20, 33, 43, 0.05);
  --shadow-overlay: 0 18px 38px -12px rgba(20, 33, 43, 0.22);

  /* Motion System (§25) */
  --motion-fast: 150ms;
  --motion-standard: 200ms;
  --motion-entrance: 300ms;
  --motion-success: 400ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
}
```

---

## 2. Typography Scale

Primary typeface: **`Manrope`** (loaded via Google Fonts on corporate/paid portal; **self-hosted WOFF2** on free NOX routes). Monospace metadata: **`JetBrains Mono`**.

| Token / Role | Desktop (`>= 1024px`) | Mobile (`<= 640px`) | Weight | Line Height | Usage |
|---|---|---|---|---|---|
| **Hero Title** | `40px – 46px` (`2.5–2.875rem`) | `28px – 34px` (`1.75–2.125rem`) | `800` | `1.10` | Landing DDE hero, NOX hero |
| **Page Title** | `28px – 32px` (`1.75–2.0rem`) | `24px – 28px` | `800` | `1.18` | App pages (`E-Stamp`, `Drafts`, `Orders`, `Tool Workbench`) |
| **Section Heading** | `20px – 24px` (`1.25–1.5rem`) | `19px – 22px` | `750–800` | `1.25` | Major vertical sections |
| **Card Title** | `16px – 18px` (`1.0–1.125rem`) | `16px` | `750` | `1.3` | Paid Service cards, NOX tool tiles, Summary headings |
| **Body Text** | `15px – 16px` | `14px – 16px` (`16px` inside mobile inputs!) | `400–500` | `1.55` | Paragraphs, checklists, legal disclosures |
| **Supporting / Labels** | `12px – 13px` | `12px – 13px` | `600–700` | `1.4` | Eyebrows (`JetBrains Mono`), helper copy, errors |

> **Numeric Tabular Rule:** Every rupee calculation, timestamp, page counter, and byte count applies `font-variant-numeric: tabular-nums`.

---

## 3. Grid & Breakpoints

- **Container Max Width:** `1280px` centered (`1440px` workbench fluid canvas capped smoothly).
- **Responsive Breakpoints:** `360px` (compact phone), `390px` (standard phone), `768px` (tablet portrait), `1024px` (laptop / sidebar collapse trigger), `1280px` (desktop), `1440px+` (wide desktop).
- **Columns & Gutters:**
  - Desktop (`>= 1024px`): `12` columns, `24px` gutter, `32–48px` outer margin.
  - Tablet (`768px–1023px`): `8` columns, `20px` gutter, `24px` margin.
  - Mobile (`<= 767px`): `4` columns, `16px` gutter, `16px` margin.

---

## 4. Component Grammar & Interaction Contracts

### Buttons & Actions
- Minimum touch target: **`44px` height** (`44–48px` for primary actions).
- **One visually dominant CTA per card/decision region:**
  - Primary Executive CTA: `#14212b` fill (`#ffffff` bold text) OR `#eac47b` Gold fill (`#221d16` bold text) on dark navy surfaces.
  - Secondary CTA: `#ffffff` fill, `1px solid #9ca8b2`, `#172b40` ink.
  - Destructive CTA (`Delete`, `Cancel Order`): explicit red outline `#b42318` isolated from primary submit controls.
- Explicit states required on all actions: **Default**, **Hover** (`150ms`), **Focus Visible** (`3px solid #3c86c6`), **Disabled**, **Loading** (`aria-busy="true"` + spinner/text change; double-submit blocked).

### Forms & Validation
- Inputs & selects: **`44–48px` height**, `16px` text on mobile to prevent iOS Safari auto-zoom.
- Visible `<label>` always sits **8px above** its input (`20–24px` vertical field rhythm).
- Required fields mark `(Required)` text in addition to `*`.
- On invalid submit: display inline field error (`aria-describedby` + `#b42318`) and **focus the first invalid input**.

### Tables & Registers
- Row height: `44–56px`; crisp `#e2e8f0` bottom dividers (`border-bottom`), **no boxed cards per cell**.
- Mobile register view collapses gracefully into stacked transaction cards displaying: **Order ID -> Service -> Status Pill -> Amount -> Action**.

### Motion & Accessibility (`prefers-reduced-motion`)
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```
- **Iconography:** Lucide SVG (`16px` inline, `20px` buttons/sidebar, `24px` card heads, `1.75px` stroke). **Zero emoji characters** as production action icons.
- **Anti-Patterns Strictly Forbidden:** Unbounded fullscreen video heroes pushing DDE paid services out of the fold, neon magenta/purple gradients, fake chatbots/AI badges, stock lawyer gavels, floating widgets blocking primary buttons, and fake ₹0 estimates before backend quotes.
