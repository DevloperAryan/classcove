---
name: "ClassCove Design System"
description: "Soft pastel mobile-first design system for ClassCove, an Indian tuition and coaching management app with Light and Dark themes."
---

## Overview

ClassCove is a calm, modern, uncluttered mobile-first tuition and coaching management app for Indian tutors and their students. The visual language pairs generous lavender-white breathing room with soft pastel hero cards, very rounded 24–32px corners, pill-shaped chips and buttons, and bold left-aligned geometric headings.

Both Light and Dark themes share the exact same layout, proportions, and component anatomy. The attached ClassCove open-book logo (teal left page, amber right page, wave beneath) is used from the files in `design/logos/` without recoloring or redrawing; teal and amber appear exclusively in the brand mark.

## Colors

Light mode uses a soft lavender-white canvas (`#F4F5FB`) with crisp white cards (`#FFFFFF`), solid black (`#111111`) primary actions, and four pastel hero card hues (lavender, mustard, mint, peach). Dark mode translates the same hierarchy onto deep navy-ink (`#111322`) and elevated indigo-slate (`#1B1E33`) surfaces, solid white (`#FFFFFF`) primary actions, and rich muted versions of the four pastel hues with white text.

- **Status Pills:** Semantic colors (`Paid`, `Partial`, `Unpaid`, `Not Set`) are reserved strictly for fee states, never used decoratively. Every pill shows its text label, not color alone.
- **Links:** "See all" links use dark gold (`#8A6800`) in Light for readability and warm yellow (`#F2C200`) in Dark. Place them on the page background or white/dark surfaces, not on pastel cards.
- **Progress Bars:** Mint-cyan (`#2FE0C0`) for standard cards. On mustard cards use near-black (`#111111`) in Light and warm yellow (`#F2C200`) in Dark. Always show the value as text beside the bar.

```yaml
colors:
  link-yellow: "#F2C200"
  link-yellow-light: "#8A6800"
  progress-mint: "#2FE0C0"
  progress-yellow: "#F2C200"
  status-paid: "#1F7A44"
  status-paid-dark: "#5EE08E"
  status-paid-bg: "#E6F6EC"
  status-paid-bg-dark: "#16362A"
  status-partial: "#9A5B00"
  status-partial-dark: "#FFC266"
  status-partial-bg: "#FFF3DC"
  status-partial-bg-dark: "#3D2F14"
  status-unpaid: "#C22E2E"
  status-unpaid-dark: "#FF8A8A"
  status-unpaid-bg: "#FDE8E8"
  status-unpaid-bg-dark: "#421F24"
  status-unset: "#5E6378"
  status-unset-dark: "#A3A8C0"
  status-unset-bg: "#ECEEF7"
  status-unset-bg-dark: "#262A44"
  light:
    background: "#F4F5FB"
    on-background: "#111111"
    surface: "#FFFFFF"
    on-surface: "#111111"
    on-surface-muted: "#656A7E"
    surface-subtle: "#ECEEF7"
    on-surface-subtle: "#111111"
    primary: "#111111"
    on-primary: "#FFFFFF"
    icon-surface: "#FFFFFF"
    on-icon-surface: "#111111"
    pastel-lavender: "#C9CCF5"
    on-pastel-lavender: "#111111"
    pastel-mustard: "#DDCF80"
    on-pastel-mustard: "#111111"
    pastel-mint: "#C8E6DD"
    on-pastel-mint: "#111111"
    pastel-peach: "#F0DFD2"
    on-pastel-peach: "#111111"
    outline: "#E2E5F1"
  dark:
    background: "#111322"
    on-background: "#FFFFFF"
    surface: "#1B1E33"
    on-surface: "#FFFFFF"
    on-surface-muted: "#A3A8C0"
    surface-subtle: "#262A44"
    on-surface-subtle: "#FFFFFF"
    primary: "#FFFFFF"
    on-primary: "#111111"
    icon-surface: "#262A44"
    on-icon-surface: "#FFFFFF"
    pastel-lavender: "#3A3F7A"
    on-pastel-lavender: "#FFFFFF"
    pastel-mustard: "#6B6130"
    on-pastel-mustard: "#FFFFFF"
    pastel-mint: "#24574D"
    on-pastel-mint: "#FFFFFF"
    pastel-peach: "#5A463A"
    on-pastel-peach: "#FFFFFF"
    outline: "#2D3250"
```

## Typography

ClassCove uses **Plus Jakarta Sans** across all display, heading, body, and label roles for its friendly geometric proportions and crisp tabular numerals (`tabular-nums`) for ₹ amounts, marks, and ranks.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

Mobile-first single-column layout sized for 390px viewports with generous 20px horizontal page padding, 16px–24px vertical section rhythm, and a floating pill-style bottom navigation bar (5 items, active item as a filled pill) on primary destinations.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
```

### Responsive behaviour

Phone is the priority. Build for 390px first; every screen must work from 360px to 1440px with no horizontal page scroll.

| Width | Tutor | Student |
|---|---|---|
| Under 768px | Bottom nav: Home, Batches, Students, Fees, More. Lists as cards | Bottom nav: Home, Results, Fees, Alerts, Profile |
| 768px to 1023px | Icon-only left sidebar, two columns where useful | Top navigation bar |
| 1024px and up | Full 240px sidebar, data tables, content max 1200px | Top navigation bar, content max 1100px |

Touch targets are at least 44px. Inputs use at least 16px text on phones. Forms open as bottom sheets on phones and as dialogs or side panels on desktop.

## Elevation & Depth

Light mode relies on clean tonal contrast between `#F4F5FB` background and `#FFFFFF` cards paired with ultra-soft ambient shadows (`0 8px 24px rgba(17, 17, 17, 0.04)`). Dark mode relies on stepped surface luminance (`#111322` -> `#1B1E33` -> `#262A44`) with subtle 1px borders where needed and zero neon glows.

## Shapes

Generous, friendly corner radii define the ClassCove silhouette: 24px–32px on hero and batch cards, 20px on list cards and inputs, and full `9999px` pills on chips, status badges, circular icon buttons, and primary action buttons.

```yaml
rounded:
  sm: 12px
  DEFAULT: 16px
  md: 20px
  lg: 24px
  xl: 28px
  2xl: 32px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel calm and immediate. Button presses and chip selections settle in 120ms, while bottom sheets and theme transitions ease in over 240ms.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Warm, direct, and practical Indian coaching terminology. Always use ₹ with Indian/standard comma grouping (`₹5,000`, `₹12,500`), realistic Indian student and tutor names (`Priya Singh`, `Rahul Sharma`, `Aman Verma`), and clear verb-driven action labels (`Add Student`, `Add Payment`, `Publish Announcement`).

## Components

There are no separate component sticker sheets. The visual references are the exported screens in `design/` (`screen.png` and `code.html` in each screen folder). Build these as React components in `src/components/` and reuse them:

- **Button:** primary (solid, pill), secondary, icon (circle), with icon
- **Card:** elevated, pastel (lavender, mustard, mint, peach), list row
- **Chip:** filter with count, batch tag
- **Search bar:** with filter button
- **Status pill:** Paid, Partial, Unpaid, Not Set
- **Navigation:** bottom nav, sidebar, top nav
- **Feedback:** empty state, loading skeleton, error message, confirm dialog

All interactive components need visible keyboard focus and a disabled state. Icon-only buttons need an accessible label.

If a screenshot and this file disagree on layout, follow the screenshot. For colors, contrast and behaviour, follow this file.
