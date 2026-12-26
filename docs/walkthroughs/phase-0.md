# Phase 0 Walkthrough: Foundations

**Status:** Complete (committed as `f2d657f`)

## What was built
- **Package manager:** `bun` only (`bun.lock`).
- **Astro 7 MDX math pipeline:** Configured `mdx()` and `markdown.processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] })` in `astro.config.mjs`.
- **RTL & shadcn migration:** Ran `./node_modules/.bin/shadcn migrate rtl -y` across 24 UI components and manually kept physical screen-edge classes in `sheet.tsx`, `sidebar.tsx`, and `drawer.tsx`.
- **Arabic typography & theme tokens (`src/styles/global.css`):**
  - Self-hosted `@fontsource/ibm-plex-sans-arabic` (400–700).
  - `katex/dist/katex.min.css` with mandatory LTR isolation (`.katex, .katex-display { direction: ltr; unicode-bidi: isolate; }`, `.katex { white-space: nowrap; }`, `svg.plot, svg.stage { direction: ltr; }`).
  - OKLCH hue-separated `--primary` (`268°`) and all 7 physics vector tokens (`--force-p`, `--force-f`, `--vec-v`, `--force-pi`, `--force-r`, `--force-fext`, `--vec-a`).
  - Forced-light `--exam-paper` / `--exam-ink` / `--exam-grid-*` tokens for both light and dark modes.
  - Motion tokens (`--ease-out`, `--ease-in-out`, `--ease-drawer`) and `prefers-reduced-motion: reduce`.
- **Layout & theme toggle:** `src/layouts/main.astro` (`<html lang="ar" dir="rtl">`, pre-paint theme script inside `try/catch`) and `src/components/ThemeToggle.tsx` (uses `useSyncExternalStore` + `DirectionProvider`).
- **Content collection:** `src/schemas/chapter.ts`, `src/content.config.ts`, `src/content/chapters/mechanics/chapter.yaml`, and `src/pages/index.astro`.
- **Visual regression fixture (kept permanently for CI):** `src/pages/rtl-check.mdx` and `src/components/RtlOverlayCheck.tsx`.
- **Test setup:** `vitest.config.ts`, `tests/unit/chapters-schema.test.ts`, `playwright.config.ts` (reuses cached `~/.cache/ms-playwright/chromium-1259`, port `4329 --ignore-lock`), and `tests/e2e/rtl-math.spec.ts`.

## Key lessons for future agents
- In MDX, blank lines inside inline `<svg>` cause MDX to wrap elements in `<p>` tags — keep inline SVG compact without blank lines.
- Base UI `Select` needs explicit `items={[{ value, label }]}` to render Arabic labels instead of raw values.
- `eslint-plugin-react-hooks` enforces `react-hooks/set-state-in-effect`: prefer `useSyncExternalStore` for browser APIs (`localStorage`, `matchMedia`, `location.hash`).
- Keep `src/hooks/use-mobile.ts` using `useSyncExternalStore` so `bun run lint` passes globally.

## Verification
```bash
bun run lint
bun run typecheck
bun run test
bun run build
bun run test:e2e
```
