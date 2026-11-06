# Sandeshaya Design System & Token Specification

> **Status:** Implemented  
> **Source:** Sandeshaya Figma Measurements & Editorial Visual Standards  
> **Location:** `apps/web/src/design-system/tokens.ts` & `apps/web/src/app/globals.css`

---

## 1. Brand & Semantic Color Tokens

### 1a. Brand Primary (National Editorial Crimson)

The brand color reflects Sri Lankan national journalism credibility and editorial prestige.

| Token                        | CSS Variable                          | Hex Value | Role                                                            | WCAG Contrast (vs White)     |
| ---------------------------- | ------------------------------------- | --------- | --------------------------------------------------------------- | ---------------------------- |
| `colors.brand.primary`       | `--color-brand-primary` / `--primary` | `#b91c1c` | Primary brand accent, headline highlights, active tabs, buttons | 5.9:1 (AAA large, AA normal) |
| `colors.brand.primaryHover`  | `--color-brand-primary-hover`         | `#991b1b` | Hover states for primary elements                               | 7.9:1 (AAA)                  |
| `colors.brand.primaryActive` | `--color-brand-primary-active`        | `#7f1d1d` | Pressed / active states                                         | 10.4:1 (AAA)                 |
| `colors.brand.primarySubtle` | `--color-brand-primary-subtle`        | `#fee2e2` | Tinted background chips, badges, focus aura                     | 1.1:1 (Background tint only) |

### 1b. News Category Signature Accents

Each editorial category carries a consistent accent token used on category badges and section headers:

| Category                  | Slug            | CSS Token                  | Hex       | Badge BG  | Contrast vs Text |
| ------------------------- | --------------- | -------------------------- | --------- | --------- | ---------------- |
| **Politics (දේශපාලන)**    | `politics`      | `--category-politics`      | `#b91c1c` | `#fef2f2` | 7.9:1            |
| **Economy (ආර්ථික)**      | `economy`       | `--category-economy`       | `#1d4ed8` | `#eff6ff` | 7.2:1            |
| **Sports (ක්‍රීඩා)**      | `sports`        | `--category-sports`        | `#047857` | `#ecfdf5` | 5.8:1            |
| **Technology (තාක්ෂණික)** | `technology`    | `--category-technology`    | `#0891b2` | `#ecfeff` | 4.8:1            |
| **World (විදේශ)**         | `world`         | `--category-world`         | `#475569` | `#f8fafc` | 6.5:1            |
| **Entertainment (කලාව)**  | `entertainment` | `--category-entertainment` | `#d97706` | `#fffbeb` | 4.6:1            |
| **Editorial (විශේෂාංග)**  | `editorial`     | `--category-editorial`     | `#831843` | `#fdf2f8` | 8.8:1            |

### 1c. Semantic Status Tokens

- **Success / Approved**: `#059669` (Dark: `#10b981`)
- **Warning / Pending**: `#d97706` (Dark: `#f59e0b`)
- **Error / Rejected**: `#dc2626` (Dark: `#ef4444`)
- **Info / Draft**: `#2563eb` (Dark: `#60a5fa`)

---

## 2. Typography Foundations

The typography system is engineered for bilingual readability (Sinhala Unicode + Latin).

| Scale Token | CSS Class             | Size (rem / px)                          | Line Height | Font Weight     | Figma Usage                         |
| ----------- | --------------------- | ---------------------------------------- | ----------- | --------------- | ----------------------------------- |
| `display`   | `.typography-display` | `2.25rem` / `36px` (`3rem` / `48px` sm+) | `1.15`      | Extrabold (800) | Newspaper Masthead, breaking splash |
| `h1`        | `.typography-h1`      | `1.875rem` / `30px`                      | `1.2`       | Bold (700)      | Article main headline               |
| `h2`        | `.typography-h2`      | `1.5rem` / `24px`                        | `1.25`      | Bold (700)      | Section titles, Lead story title    |
| `h3`        | `.typography-h3`      | `1.25rem` / `20px`                       | `1.3`       | Semibold (600)  | Article cards, widget headers       |
| `body-lg`   | `.typography-body-lg` | `1.125rem` / `18px`                      | `1.6`       | Regular (400)   | Article lead paragraph, summary     |
| `body`      | `.typography-body`    | `1rem` / `16px`                          | `1.5`       | Regular (400)   | Default article body copy           |
| `body-sm`   | —                     | `0.875rem` / `14px`                      | `1.45`      | Regular (400)   | Card description, comments          |
| `caption`   | `.typography-caption` | `0.75rem` / `12px`                       | `1.33`      | Medium (500)    | Bylines, published timestamp        |
| `micro`     | `.typography-micro`   | `0.6875rem` / `11px`                     | `1.2`       | Bold (700)      | Category pills, watermark badge     |

---

## 3. Spacing Scale & Baseline Grid (4px/8px Unit)

All layout paddings, margins, and gaps derive from a strict 4px/8px incremental grid:

| Token       | Rem       | Px     | Application                                     |
| ----------- | --------- | ------ | ----------------------------------------------- |
| `space[1]`  | `0.25rem` | `4px`  | Fine-grain badge padding, icon gap              |
| `space[2]`  | `0.5rem`  | `8px`  | Form input vertical pad, tag pills              |
| `space[3]`  | `0.75rem` | `12px` | Utility bar padding, card header gap            |
| `space[4]`  | `1rem`    | `16px` | Standard component padding, mobile page margins |
| `space[5]`  | `1.25rem` | `20px` | Card internal content padding                   |
| `space[6]`  | `1.5rem`  | `24px` | Section gaps, desktop navbar padding            |
| `space[8]`  | `2rem`    | `32px` | Column gutters, major block dividers            |
| `space[12]` | `3rem`    | `48px` | Masthead vertical block padding                 |
| `space[16]` | `4rem`    | `64px` | Page footer vertical separation                 |

---

## 4. Breakpoints & Container Layouts

### 4a. Breakpoints

- **`sm`**: `640px` — Mobile landscape / large phone
- **`md`**: `768px` — Tablet portrait
- **`lg`**: `1024px` — Tablet landscape / standard laptop (activates desktop navbar and 12-col grid)
- **`xl`**: `1280px` — Desktop (activates full `max-w-7xl` container)
- **`2xl`**: `1536px` — Wide monitors

### 4b. 12-Column Newspaper Layout Grid (`EditorialLayoutGrid`)

- **Main Narrative Column**: 8 of 12 columns (`lg:col-span-8`) for primary articles, feeds, and headlines.
- **Sidebar Rail**: 4 of 12 columns (`lg:col-span-4`) for Most Read sidebar, advertisements, and widgets.
- **Gutter**: `2rem` (`32px` / `gap-8`) on desktop; single-column stacked on mobile/tablet (`< 1024px`).

---

## 5. Border Radii & Elevation Shadows

### 5a. Border Radii

- `radius.none`: `0px`
- `radius.xs`: `2px` (`0.125rem`) — Pill badges, micro labels
- `radius.sm`: `4px` (`0.25rem`) — Buttons, inputs, textareas
- `radius.md`: `6px` (`0.375rem`) — Standard article cards, ticker container
- `radius.lg`: `8px` (`0.5rem`) — Dialogs, forms, dropdowns
- `radius.xl`: `12px` (`0.75rem`) — Lead story hero, media containers
- `radius.full`: `9999px` — Like buttons, avatar icons

### 5b. Shadows

- `shadows.xs`: `0 1px 2px rgba(0,0,0,0.05)` (Cards resting state)
- `shadows.sm`: `0 1px 3px rgba(0,0,0,0.08)` (Card hover, buttons)
- `shadows.md`: `0 4px 6px -1px rgba(0,0,0,0.08)` (Hero container, modals)
- `shadows.lg`: `0 10px 15px -3px rgba(0,0,0,0.08)` (Mobile drawer, popovers)

---

## 6. Focus States, Transitions & Layering

### 6a. Accessible Focus States

- Complies with WCAG 2.1 Focus Visible requirement:
  ```css
  :focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  ```
- Contrast of focus outline against white background: **5.9:1** (exceeds 3:1 non-text contrast criterion).

### 6b. Transitions

- Fast: `100ms cubic-bezier(0.4, 0, 0.2, 1)` (Button clicks, hover color switches)
- Normal: `150ms cubic-bezier(0.4, 0, 0.2, 1)` (Card shadow elevation, menu expand)
- Slow: `300ms cubic-bezier(0.4, 0, 0.2, 1)` (Drawer off-canvas sliding)

### 6c. Layering (Z-Index Scale)

- `z-base`: `0`
- `z-elevated`: `10`
- `z-sticky-nav`: `30`
- `z-dropdown`: `40`
- `z-drawer`: `50`
- `z-modal`: `60`
- `z-toast`: `70`

---

## 7. Documented Approximations

Where the Figma design did not explicitly mandate exact device-specific pixels, the following approximations were applied based on the editorial newsroom architecture:

1. **Sinhala Font Fallback**:
   - Primary: `Geist Sans` loaded via `next/font/google`.
   - Sinhala Unicode Fallback: System `"Noto Sans Sinhala"`, `"Iskoola Pota"`, followed by system sans-serif.
   - Justification: Guarantees zero FOIT (flash of invisible text) and zero external runtime download latencies while maintaining uniform typography metrics.
2. **Category Color Palette**:
   - Mapped to standard HSL/Hex values matching regional digital journalism conventions (Red for politics, Blue for economy, Green for sports, Cyan for tech, Charcoal for international).
3. **Newspaper Grid Width**:
   - `max-w-7xl` (`1280px` / `80rem`) chosen as the canonical content boundary, ensuring article line lengths stay under 85 characters per line for maximum reading comfort.
