# Colors

Bad Metronome uses a two-role accent system (**Dominant** and **Secondary**) backed by the Crayola 64 palette, WCAG contrast grading, and Light / Dark / System theme support.

## Architecture

- **`src/context/Theme.tsx`** — `ThemeProvider` and `useTheme()` manage the `light` / `dark` / `system` preference (`bad-metronome:theme` in `localStorage`) and toggle `.dark` on `<html>`.
- **`src/context/Colors.tsx`** — `ColorsProvider` and `useColors()` manage `dominantColor` and `secondaryColor` (`bad-metronome:dominantColor` and `bad-metronome:secondaryColor` in `localStorage`), applying CSS custom properties whenever the palette or resolved theme changes.
- **`src/lib/colors/`** — Pure helpers for the Crayola 64 palette (`crayola-64.ts`), WCAG luminance/contrast/ΔE grading (`contrast.ts`), brand accent resolution and CSS variable derivation (`accents.ts`), and curated pairings (`pairings.ts`).
- **`src/components/colors/`** — UI components for the footer trigger (`ColorPickerButton`), modal settings view (`ColorSettings`), role tiles (`ColorRoleTile`), live preview (`ColorPairPreview`), contrast meter (`ContrastScoreMeter`), crayon tray (`CrayonTray`, `CrayonSwatch`, `ContrastGradeBadge`, `SelectionCheckMark`), and suggested pairings (`SuggestedPairings`).

## Using Colors in Components

### CSS Custom Properties

`ColorsProvider` writes these variables onto `:root` (with first-paint brand defaults in `src/index.css`):

| Variable          | Purpose                                                             |
| ----------------- | ------------------------------------------------------------------- |
| `--c-primary`     | Dominant accent fill (e.g., active buttons, flasher glow)           |
| `--c-on-primary`  | High-contrast foreground text/icon color on `--c-primary`           |
| `--c-primary-ink` | Contrast-adjusted dominant color for text, focus rings, and accents |
| `--c-secondary`   | Secondary accent color (e.g., borders, rules)                       |
| `--c-wash`        | Subtle tinted surface wash derived from the dominant accent         |

Reference them in Tailwind v4 utilities with the shorthand syntax, e.g. `bg-(--c-primary)`, `text-(--c-on-primary)`, `border-(--c-secondary)`, `bg-(--c-wash)`.

### Reading and Updating Preferences

```tsx
import { useColors } from '../context/Colors';

const {
	dominantColor,
	secondaryColor,
	setDominantColor,
	setSecondaryColor,
	setColors,
	swapColors,
} = useColors();
```

- `null` for either role means “use that role’s brand default.”
- `swapColors()` swaps Dominant and Secondary and collapses back to `null` / `null` when the swap restores the brand defaults.

### Contrast Grading & Pairings

- **Grades:** `A` (≥ 7), `B` (≥ 4.5), `C` (≥ 3), `D` (≥ 2), `F` (< 2 or pair separation ΔE < 12).
- `ratePalette` and `ratePaletteIfRolePicked` score a pair across surfaces using the weaker of the two roles.
- `SUGGESTED_PAIRINGS` exposes brand-first curated pairings filtered to passing grades, with `pairingMatchesSelection` for highlighting the active pair.

## Decisions

- **Contrast thresholds are a floor.** The WCAG grade cutoffs (`A` ≥ 7, `B` ≥ 4.5, `C` ≥ 3, `D` ≥ 2) and the ΔE separation floor (`PAIR_SEPARATION_MIN = 12`) are the shipped defaults. No configuration is built for them; a developer who insists on different values can change them in code and owns the result.
- **Crayola 64 is the only palette.** Custom `{ id, name, hex }` palettes aren’t supported. A fixed, graded palette avoids decision fatigue and keeps low-contrast picks out of reach.

## Open Questions & Future Items

- **Extract shared package (`@kmsullivan/crayon-picker`):** Poison Rhythm and Bad Metronome each carry their own copy of the color library and picker components. Extracting a shared package (`core` + `react` + default Tailwind v4 stylesheet) for reuse across `_apps` projects hasn’t been started. Its shape, build, and migration are still open, but it will be an open, public npm package (no private registry or Vercel auth token).
