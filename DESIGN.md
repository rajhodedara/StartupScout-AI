# Design System — Signal Intelligence Protocol

> Extracted from the Stitch project **StartupScout Intelligence Terminal** (ID: 15832257418696169197).  
> Design language: **Industrial Mission-Control** — clinical, data-dense, mechanical. No blurs, no glows (except the pulsing signal meter), no soft shadows.

---

## Color Tokens

All colors are defined for a **dark color mode** with a `Void` base canvas.

### Semantic Roles

| Token Name         | Hex       | Role / Usage                                                                 |
|--------------------|-----------|------------------------------------------------------------------------------|
| `background`       | `#101417` | Base application canvas (alias: `Void`). Minimum eye-strain during extended monitoring. |
| `surface`          | `#1C2024` | Elevated modules, dashboard widgets, card backgrounds (alias: `Steel`).       |
| `surface-dim`      | `#101417` | Identical to background; used for recessed / lowest-level areas.             |
| `surface-bright`   | `#36393E` | Highest surface layer; used for tooltips or topmost overlays.                |
| `surface-container-lowest` | `#0B0F12` | Deepest container well, below canvas.                               |
| `surface-container-low`    | `#181C20` | —                                                                   |
| `surface-container`        | `#1C2024` | Default container.                                                  |
| `surface-container-high`   | `#272A2E` | —                                                                   |
| `surface-container-highest`| `#323539` | Topmost container surface.                                          |
| `outline`          | `#8C9196` | Default border / divider stroke.                                             |
| `outline-variant`  | `#42474C` | Subtle structural dividers (e.g., table row lines).                          |

### Primary — `Active` (Interactive / Focus States)

| Token Name              | Hex       | Usage                                                  |
|-------------------------|-----------|--------------------------------------------------------|
| `primary`               | `#ADCADE` | Default primary tint (light form of Active).           |
| `primary-container`     | `#5E7A8C` | **Active** — desaturated slate blue. Used for interactive states, focused signals, primary nav indicators, and primary button top-border accent. |
| `on-primary`            | `#163343` | Text/icons on `primary` fill.                          |
| `on-primary-container`  | `#FFFFFF` | Text/icons on `primary-container` fill.                |
| `inverse-primary`       | `#466273` | Primary used on inverse (light) surfaces.              |
| `primary-fixed`         | `#C9E7FB` | Fixed primary (ignores color mode).                    |
| `primary-fixed-dim`     | `#ADCADE` | Dimmed fixed primary.                                  |
| `on-primary-fixed`      | `#001E2D` | Text on `primary-fixed`.                               |
| `on-primary-fixed-variant` | `#2E4A5B` | Subdued text on `primary-fixed`.                    |

### Secondary — `Signal` (High-Priority / OpportunityScore Accent)

| Token Name                 | Hex       | Usage                                                                     |
|----------------------------|-----------|---------------------------------------------------------------------------|
| `secondary`                | `#F3BE57` | **Signal** — high-contrast amber. Used for high-tier OpportunityScores and critical alerts only. |
| `secondary-container`      | `#946B00` | Container background when Signal color is prominent.                      |
| `on-secondary`             | `#412D00` | Text/icons on `secondary` fill.                                           |
| `on-secondary-container`   | `#FFF7F0` | Text/icons on `secondary-container` fill.                                 |
| `secondary-fixed`          | `#FFDEA6` | Fixed secondary (ignores color mode).                                     |
| `secondary-fixed-dim`      | `#F3BE57` | Dimmed fixed secondary.                                                   |
| `on-secondary-fixed`       | `#271900` | Text on `secondary-fixed`.                                                |
| `on-secondary-fixed-variant` | `#5D4200` | Subdued text on `secondary-fixed`.                                      |

### Tertiary — Neutral UI Structure

| Token Name               | Hex       | Usage                                        |
|--------------------------|-----------|----------------------------------------------|
| `tertiary`               | `#C4C6CE` | Neutral structural elements.                 |
| `tertiary-container`     | `#74767E` | Neutral container / `Ghost` alias.           |
| `on-tertiary`            | `#2D3037` | Text on `tertiary` fill.                     |
| `on-tertiary-container`  | `#FFFFFF` | Text on `tertiary-container` fill.           |
| `tertiary-fixed`         | `#E1E2EA` | Fixed tertiary.                              |
| `tertiary-fixed-dim`     | `#C4C6CE` | Dimmed fixed tertiary.                       |
| `on-tertiary-fixed`      | `#191C22` | Text on `tertiary-fixed`.                    |
| `on-tertiary-fixed-variant` | `#44474D` | Subdued text on `tertiary-fixed`.         |

### Text / On-Surface

| Token Name          | Hex       | Usage                                           |
|---------------------|-----------|-------------------------------------------------|
| `on-surface`        | `#E0E2E8` | Primary body text on any surface.               |
| `on-surface-variant`| `#C2C7CC` | Subdued / secondary text, metadata labels (`Ghost` role). |
| `on-background`     | `#E0E2E8` | Text directly on the background canvas.         |
| `inverse-surface`   | `#E0E2E8` | Surface color for inverse (light) contexts.     |
| `inverse-on-surface`| `#2D3135` | Text on inverse surface.                        |

### Error

| Token Name         | Hex       |
|--------------------|-----------|
| `error`            | `#FFB4AB` |
| `on-error`         | `#690005` |
| `error-container`  | `#93000A` |
| `on-error-container` | `#FFDAD6` |

### Named Semantic Aliases (used in component specs)

| Alias    | Resolved Hex | Description                                      |
|----------|-------------|--------------------------------------------------|
| `Void`   | `#0D0F12`   | Base canvas (slightly deeper than `background`). |
| `Steel`  | `#1A1D23`   | Structural partitions, card/header surfaces.     |
| `Active` | `#5E7A8C`   | Interactive states, focus, navigation indicators.|
| `Signal` | `#E6B34D`   | High-tier scores and critical alerts only.       |
| `Ghost`  | `#8E9196`   | Inactive labels, non-essential metadata icons.   |

---

## Typography

Two typefaces are used in a dual-strategy: **Inter** for narrative/UI, **JetBrains Mono** for all quantitative / terminal-style data.

### Font Families by Role

| Role               | Font Family      | When to use                                                     |
|--------------------|------------------|-----------------------------------------------------------------|
| Display / Headline | **Inter**        | Section titles, page headings, structural UI labels.            |
| Body               | **Inter**        | Descriptions, long-form text, navigation items.                 |
| Data / Monospace   | **JetBrains Mono** | All numbers, timestamps, scores, status readouts, table headers, metadata labels — anything that reads like terminal output. |

### Type Scale

| Token        | Font Family     | Size  | Weight | Line Height | Letter Spacing | Use case                                    |
|--------------|-----------------|-------|--------|-------------|----------------|---------------------------------------------|
| `headline-lg`| Inter           | 24px  | 600    | 32px        | −0.02em        | Page/section headlines.                     |
| `headline-md`| Inter           | 18px  | 600    | 24px        | —              | Card headers, module titles.                |
| `body-md`    | Inter           | 14px  | 400    | 20px        | —              | Standard body copy, descriptions.           |
| `body-sm`    | Inter           | 12px  | 400    | 16px        | —              | Supporting text, helper copy.               |
| `data-lg`    | JetBrains Mono  | 16px  | 500    | 20px        | +0.02em        | Large scores, prominent metrics.            |
| `data-md`    | JetBrains Mono  | 13px  | 500    | 18px        | —              | Default table cell content, status values.  |
| `data-sm`    | JetBrains Mono  | 11px  | 400    | 14px        | —              | Table column headers (UPPERCASE), metadata labels, field corner labels. |

> **Rule:** All table headers must be rendered in `data-sm` (JetBrains Mono, 11px, UPPERCASE). All numeric scores, timestamps, and status chips must use `data-md` or `data-lg`.

---

## Spacing & Layout Scale

| Token               | Value | Description                                                     |
|---------------------|-------|-----------------------------------------------------------------|
| `unit`              | 4px   | Base grid unit. All component internal padding is a multiple.  |
| `stack-tight`       | 4px   | Tight vertical stack gap (icon + label, chip rows).             |
| `gutter`            | 8px   | Column gutter in the 12-column grid.                            |
| `stack-base`        | 12px  | Default vertical spacing between stacked items.                 |
| `container-padding` | 16px  | Outer margin on all viewports. Kept tight for density.          |

### Grid & Layout Rules

- **Desktop:** Fixed 12-column grid, 8px gutters, 16px margins. Persistent left-hand "Command" rail. Modules grouped in `Steel` containers.
- **Tablet:** Reflow to 2-column stacked modules.
- **Mobile:** Single-column flow. Monospace data fields remain fixed-width to prevent layout shift.

### Border Radius

| Context               | Radius | Rule                                                          |
|-----------------------|--------|---------------------------------------------------------------|
| All primary UI (buttons, cards, inputs, chips) | **0px** | Sharp / rectangular — no rounding on structural components.  |
| Internal icons / micro-indicators | **2px** | Optional, only when needed for clarity.     |

### Borders & Elevation (No Shadows)

Depth is expressed through **tonal layering** and **micro-borders**, not box-shadows or blurs:

| Level       | Color                    | Description                              |
|-------------|--------------------------|------------------------------------------|
| Level 0     | `Void` (`#0D0F12`)       | Base application background.             |
| Level 1     | `Steel` (`#1A1D23`)      | Elevated modules and widgets.            |
| Hover state | `Active` at 20% opacity  | 1px solid border on hovered / focused modules. |

---

## Signature Visual Element — Signal Strength Meter

The primary visualization for **OpportunityScores** (0–100). Displayed as a series of **5–10 vertical bar segments**.

### Structure

```
[ ■ ][ ■ ][ ■ ][ □ ][ □ ]   ← example: 3/5 segments active
```

- Each segment is a thin vertical rectangle.
- **Inactive segments:** Border-only (1px `Ghost` color `#8E9196`), no fill.
- **Active segments:** Solid fill using `Active` color (`#5E7A8C`).

### Score States

| State    | Score Range | Appearance                                                                                         |
|----------|-------------|-----------------------------------------------------------------------------------------------------|
| **Low**  | 0–49        | 1–4 segments solid `Active` (`#5E7A8C`). Remaining segments: border-only `Ghost`. No animation.    |
| **Medium** | 50–89     | 5–8 segments solid `Active` (`#5E7A8C`). Remaining segments: border-only `Ghost`. No animation.    |
| **High** | 90–100      | All segments solid `Active` (`#5E7A8C`), **except the final (rightmost) segment**, which uses `Signal` amber (`#E6B34D`) fill AND runs a CSS `pulse` animation. |

### High-Signal Pulse Animation

Applied **only** to the final segment of a > 90 score item:

```css
@keyframes signal-pulse {
  0%   { opacity: 1.0; }
  50%  { opacity: 0.4; }
  100% { opacity: 1.0; }
}
```

The animation simulates a live transmission. No other elements in the UI use glow or pulse effects.

---

## Component Rules Summary

| Component      | Key Rules                                                                                        |
|----------------|--------------------------------------------------------------------------------------------------|
| **Button — Primary** | `Steel` background + 1px `Active` top-border. Text color: `Active`.                   |
| **Button — Signal Alert** | Solid `Signal` amber fill + black text. Use only for critical/irreversible actions. |
| **Data Table** | 1px `Steel` dividers. Headers: `data-sm` UPPERCASE monospace. Cells: `data-md` monospace.       |
| **Input Field** | `Void` background, `Steel` border (1px). On focus: border changes to `Active`; small `"INPUT"` label in `data-sm` appears in top-right corner. |
| **Status Chip** | No background fill. 1px border: `Ghost` (neutral), `Active` (live), `Signal` (high-priority). Text: monospace. |
