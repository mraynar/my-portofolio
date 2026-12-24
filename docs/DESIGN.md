# Design System Specification v2 (Editorial Monochrome)

## 1. Visual Foundation & Design Tokens
Portfolio v2 implements a calm, legible, high-contrast editorial aesthetic tailored for international freelance web and mobile clients. Color is intentionally absent from UI chrome so photography and project screenshots stand on their own.

### 1.1 Color Token Table
| Token | Light | Dark | Usage |
| :--- | :--- | :--- | :--- |
| `--canvas` | `#FFFFFF` | `#0A0A0A` | Page background |
| `--ink` | `#0A0A0A` | `#F5F5F5` | Primary headings & body ink |
| `--muted` | `#666666` | `#A3A3A3` | Captions, metadata, secondary labels |
| `--line` | `#E8E8E8` | `#262626` | 1px hairlines, subtle borders, dividers |

- Zero brand accent colors on buttons, links, cards, or headings.
- Color enters strictly through real portraits and project visuals.
- Admin destructive actions or validation errors may use muted semantic red accompanied by clear explanatory text.

## 2. Typography System
- **Headings**: Self-hosted `Instrument Serif` (`font-display: swap`), regular upright weight.
  - `H1`: `clamp(2.75rem, 7vw, 6rem)`, tight editorial line-height (`1.02` to `1.08`).
  - `H2`: `clamp(2rem, 4vw, 3.25rem)`, line-height `1.12`.
  - Upright throughout: never style, italicize, or color single words inside a heading.
- **Body & UI**: Self-hosted `Geist` (`font-display: swap`), `17px` base body size, `1.6` line-height, maximum `65ch` prose width.
- **Monospace**: `Geist Mono` or `ui-monospace` strictly for technical identifiers, slugs, or tabular metadata in Admin.

## 3. Layout, Rhythm & Surface Geometry
- **Container**: Left-aligned `max-width: 1120px`, consistent horizontal padding (`20px` mobile, `32px` tablet/desktop).
- **Vertical Spacing**: `96px` to `160px` section spacing on desktop; `64px` to `80px` on mobile.
- **Hairlines & Radii**: `1px solid var(--line)` structural borders; subtle `4px` to `8px` radii (pill buttons only when clear primary/secondary affordance).
- **Media Framing**: Project cards use `aspect-[16/10]` frames (`MediaFrame`) with optional `Open live demo` footer action kept within a fixed `45px` footer row so card heights stay uniform.
- **Elevation**: Zero drop shadows (`box-shadow: none`), zero glassmorphism, zero gradients.

## 4. Motion & Accessibility
- Motion occurs strictly in response to user actions (`150ms` to `200ms` CSS transitions).
- Honor `@media (prefers-reduced-motion: reduce)` unconditionally.
- Enforce WCAG AA contrast in both light and dark modes.
- Minimum `44px x 44px` interactive hit area for every button, link, toggle, and control.
- Visible `:focus-visible` outline (`2px solid var(--ink)` with `2px` offset) across keyboard navigation.

## 5. Forbidden Patterns
- Neo-brutalist thick outlines and hard offset shadows
- Multi-color brand palettes, gradients, or glassmorphism
- Decorative 3D blobs, illustrations, or tiled symbol background patterns
- Uniform bordered cards wrapping every content type
- Uppercase kicker labels stacked above every heading
- Italicizing or coloring single words inside headings
- Skill progress bars, unverified numeric claims, or section entrance fade animations
- Emojis, text glyphs used as icons, or cliche copy (such as passionate developer)
