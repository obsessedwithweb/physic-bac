# AGENTS.md: Arabic interactive Bac physics

Static Astro site. A student with no teacher learns a chapter and can then solve its exam questions.
UI and content are Arabic. Code, comments and commits are English.

## Read before working
- `docs/PLAN.md`: architecture, engine, components, build phases. Read the section for your phase.
- `docs/walkthroughs/`: walkthroughs of completed phases (what was built, key gotchas, how to extend).
- `docs/CHAPTER-mechanics.md`: modules, labs, question patterns. Read before writing any content or lab.
- `docs/verification.md`: independent expected values and source errors. Read before writing tests or solutions.
- `docs/data/exercise-index.csv`: the 60 source exam exercises and their pattern tags.

## Hard rules

### 1. Math must be left-to-right (verified bug)
KaTeX sets no direction, so inside an RTL page `v = 5 m/s` renders as `m/s 5 = v`.
See `docs/rtl-math-bug.png`. Keep this in the global CSS, with a Playwright screenshot test that guards it:
```css
.katex, .katex-display { direction: ltr; unicode-bidi: isolate; }
svg.plot, svg.stage { direction: ltr; }
```
- Arabic `<text>` inside an SVG gets `direction="rtl"`; `text-anchor="start"` then means the right edge.
- Never put Arabic inside a formula (`\text{}` included). Label it in HTML beside the formula.

### 2. Astro 7 Markdown math (verified)
The default processor (Sätteri) does not run remark/rehype plugins. With no math setup, `$v_{lim}$` in MDX
fails the build with `ReferenceError: lim is not defined`. Use the `unified()` processor:
```js
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
export default defineConfig({
  markdown: { processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }) },
  // keep your existing integrations; add mdx() if it is not there
});
```

### 3. Version pins
- Node >= 22.23.4.
- Bun >= 1.5.0: `bun fmt`, `bun lint` and `bun check` are built in (config in `bunfig.toml`); there is no
  Prettier or ESLint. `bun fmt` cannot format `.astro` files and `bun check` cannot type-check them, so
  `bun run typecheck` runs `bun check` **and** `astro check`, and the format script is scoped to ts/tsx —
  never bare `bun fmt` (it would rewrite lesson YAML and Markdown docs).
- `typescript@^6` (`@astrojs/check` does not accept TypeScript 7).
- `katex@^0.16` (`rehype-katex` renders with 0.16; a newer CSS would not match the HTML).

### 4. One source of truth
- Every number on screen comes from `src/engine`. Content and components never hard-code a computed result.
- Displayed formula, substituted formula and value come from the same expression object.
- Never copy an answer from the source PDFs. Their keys contain errors (`docs/verification.md`).
- `src/engine` is pure TypeScript: no React, no DOM.

### 5. Islands
- Each React island is a separate React root. Share state between islands with nanostores, not context.
- Wrap each island root in shadcn's `DirectionProvider` for RTL.
- Hydrate labs with `client:visible`.

### 6. Content
- Build the interaction first; add text only for what it cannot show.
- A text block is at most 2 sentences, about 25 words. Conclusion first. One new term per block.
- Modern Standard Arabic, exam vocabulary. Western digits (0-9).
- Write in the guide's own words. Do not paste paragraphs from the source PDFs.
- Banned filler: "كما تعلمون"، "من المعروف أن"، "بكل بساطة"، "لا تقلق"، "في هذا الدرس سوف".

### 7. Physics
- Vector expressions do not change with the direction of motion; only projections take signs.
- Say "محصلة القوى", not "قوة", when stating the conditions of Newton's first law.
- No centrifugal force in a Galilean frame.
- `v = √(GM/r)` is for circular orbits only.
- A geostationary satellite needs all three: equatorial plane, same sense as Earth, period equal to Earth's.

## Done means
`bun run lint`, `bun run typecheck` (`bun check` + `astro check`) and `vitest run` pass; the RTL screenshot
test passes; the changed screens work at 360 px wide,
by touch and by keyboard, and with reduced motion. Write `docs/walkthroughs/phase-N.md` (what was built, key
lessons/gotchas for future agents, verification commands, and deferred items) before committing the phase.
End each phase with a short summary: built, tested, skipped, and open questions.

## Source PDFs (docs/data/mechanic/)
- bac-exams.pdf, theory.pdf, summary.pdf (ملخص شامل), basics.pdf (مفاهيم أساسية)
- Read pages as images, never as extracted text:
  pdftoppm -r 150 -f 3 -l 3 -png docs/data/mechanic/bac-exams.pdf /tmp/page
- Open only the pages the current task needs.
- Never copy answers from them; check docs/verification.md.
