---
name: portfolio-ui
description: Procedures for constructing monochrome editorial UI components matching docs/DESIGN.md v2 tokens and accessibility standards.
---
# Procedure: Constructing Portfolio UI Components (v2)
1. **Tokens**: Use only `--canvas`, `--ink`, `--muted`, and `--line` (`#FFFFFF`/`#0A0A0A` light, `#0A0A0A`/`#F5F5F5` dark). Zero accent colors, zero gradients, zero shadows.
2. **Structure**: Clean 1px hairline borders (`1px solid var(--line)`), subtle 4px to 8px border radii, left-aligned grid (`max-width: 1120px`), generous vertical rhythm (`96px-160px` desktop, `64px-80px` mobile).
3. **Typography**: Self-hosted `Instrument Serif` for headings (`H1 clamp(2.75rem, 7vw, 6rem)`, `H2 clamp(2rem, 4vw, 3.25rem)`), `Geist` for body (`17px`, line-height `1.6`, max-width `65ch`) and UI. Never italicize or color individual words in headings.
4. **Accessibility & Motion**: Minimum `44px` interactive targets, clear keyboard `:focus-visible` ring, WCAG AA contrast in both light and dark modes, `150ms-200ms` transitions only on user interaction respecting `prefers-reduced-motion`.
5. **Limits**: Keep every source file at or under 300 lines. Run `npm run check:all` before committing.
