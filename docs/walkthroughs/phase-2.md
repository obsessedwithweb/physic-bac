# Phase 2 — Bun built-ins replace Prettier + ESLint

Two commits: `39b3d09` (tooling swap) then the `bun fmt` reformat commit that includes this file.

## What was built

- `bunfig.toml` holds all formatter/linter config:
  - `[fmt]` mirrors the old `.prettierrc` (printWidth 80, tabWidth 2, `semi = false`, `singleQuote = false`,
    `trailingComma = "es5"`, `endOfLine = "lf"`) plus `[fmt.sortTailwindcss]` with
    `stylesheet = "src/styles/global.css"` and `functions = ["cn", "cva"]`. Import sorting stays off, as before.
  - `[lint]` carries defaults only (see gotcha 1).
- Deleted `eslint.config.js`, `.prettierrc`, `.prettierignore`; removed 9 devDependencies: `eslint`,
  `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`, `typescript-eslint`,
  `prettier`, `prettier-plugin-astro`, `prettier-plugin-tailwindcss`. Kept `typescript ~6.0.2` and
  `@astrojs/check` (Astro 7 itself depends on `typescript ^6.0.3`; the pin rationale in AGENTS.md is unchanged).
- Scripts (names unchanged, `--no-script` so Bun runs the built-in, not a script of the same name):
  - `lint`: `bun lint --no-script` — bare `bun lint` still works (dispatches to the script).
  - `format`: `bun fmt --no-script` scoped to `src/**/*.{ts,tsx}`, `tests/**/*.{ts,tsx}`, `scripts/**/*.mjs`,
    `*.{ts,mjs}`.
  - `typecheck`: `bun check --no-script && astro check`.
- One-time reformat: 78 files (61 `src/`, 16 `tests/`, 1 `scripts/`), line-splits and Tailwind class order
  only; no string contents changed (Arabic copy verified intact in the diff).
- Docs: README script table + requirements, AGENTS.md version pins and done-criteria.

## Key gotchas (verified by probing, not assumed)

1. **No ESLint config ≠ linted.** With no config at all, `bun lint` ignores every `.ts`/`.tsx`
   ("no matching configuration was supplied") and only lints `.js`/`.mjs`. The mere presence of a
   `[lint]` section in `bunfig.toml` activates the defaults: ESLint recommended + typescript-eslint
   recommended + `react`/`react-hooks` (because `react` is in package.json) + `bun:test` rules —
   97 rules on, 122 files, ~10 ms. If lint ever reports ~40 files, the `[lint]` section was lost.
2. **`bun fmt` has no Astro parser.** `.astro` files error with "No parser could be inferred"; the format
   script's globs exclude them by design. The 10 `.astro` route/layout files are hand-formatted now, and
   Tailwind classes inside them are no longer sorted.
3. **Never run bare `bun fmt`.** It formats ~275 files including lesson YAML, Markdown docs, JSON and CSS
   (165 files needed formatting repo-wide vs 78 in the scoped set). Always go through `bun run format`.
4. **`bun check` cannot see `.astro` files** (TS6054 unsupported extension; 118 files vs astro check's 127).
   That is why `typecheck` runs both. `bun check` alone would silently drop frontmatter/template errors
   in routes and layouts.
5. **Script-name shadowing:** a `lint`/`fmt`/`check` script makes bare `bun <name>` run the script.
   Ours is intentional (`bun lint --no-script` inside), and verified non-recursive. Do not add a script
   literally named `check`.
6. `eslint-plugin-react-refresh` cost nothing to drop: its Vite config enables only
   `only-export-components`, which the old config already set to `"off"`.
7. The old ESLint config never linted `.astro`/`.mdx` (files were `**/*.{ts,tsx}`), so lint coverage of
   Astro files is unchanged — still none. `astro check` remains the only `.astro` gate.

## Verification

- `bun run lint` — pass: no problems in 122 files.
- `bun run typecheck` — pass: `bun check` 118 files 0 errors; `astro check` 127 files, 0/0/0.
- `bun fmt --check` (format-script patterns) — pass: all 116 files formatted. (The tree was not
  format-clean before this phase — Prettier flagged 81 files.)
- `bun run test` — pass: 78 tests, 12 files.
- `bun run build` — pass: 39 pages.
- `bun run test:e2e` — 42 passed, **2 failed (pre-existing)**: `e10-tracer.spec.ts` (mobile-360 +
  desktop-1280) times out waiting for the link `ابدأ تمرين E10`, which the redesigned chapter map no
  longer renders. Reproduced identically at the parent commit `bdedfcf` in a scratch worktree, so it is
  not caused by this phase. Fix belongs with chapter-map work, not tooling.

Note: e2e specs regenerate tracked screenshots under `docs/walkthroughs/stage-b|stage-c/*.png`; this
phase reverted that churn instead of committing it.

## Deferred

- Type-aware lint (`[lint] typeAware = true`): now a one-line opt-in if wanted; the previous ESLint setup
  was not type-aware either. Expect new findings (e.g. floating promises) — separate phase.
- `bun check -i` incremental cache: full check is ~0.3 s at this size; not worth the cache file.
- Pre-commit hook via `bun lint --staged` / `bun fmt --staged`: trivial to add later.
- Editor settings: VS Code ESLint/Prettier extensions are inert now (no packages/config); the Astro
  extension still type-checks in-editor. No `.vscode/settings.json` was added.

## Open questions

- Should `.astro` files get any formatting back (e.g. editor-only), or stay hand-formatted? Currently hand.
- Fix or retire the stale `e10-tracer` spec (see verification above)?
