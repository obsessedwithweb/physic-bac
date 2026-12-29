# Plane Chapter Stage C Walkthrough

**Status:** Complete — waiting for user review before committing.

## Built
- **PDF-verified exercises (E04, E19, E24, E31, E48, E55):** Rendered source pages from `docs/data/mechanic/bac-exams.pdf` (pp. 1, 6, 9, 11, 18, 21) as images and built [`src/lib/plane-exams.ts`](../../src/lib/plane-exams.ts), [`src/components/exam/PlaneExamRunner.tsx`](../../src/components/exam/PlaneExamRunner.tsx), and unified dynamic route [`src/pages/mechanics/exams/[slug].astro`](../../src/pages/mechanics/exams/%5Bslug%5D.astro):
  - **كبح السيارة ومسافة التوقف** (`/mechanics/exams/braking-car/`)
  - **دفع الصندوق على سطح أفقي** (`/mechanics/exams/pushed-crate/`)
  - **قذف جسم صعوداً على المائل** (`/mechanics/exams/up-the-incline/`)
  - **سحب الصندوق بقوة مائلة** (`/mechanics/exams/pulled-box/`)
  - **قياس حركة بالتصوير المتعاقب** (`/mechanics/exams/chronophotography/`)
  - **صعود ثم هبوط على المائل** (`/mechanics/exams/up-then-down/`)
- **All 6 remaining plane lessons** (lessons 1–4, 7–8, chained into lessons 5–6):
  - `lesson-plane-1.yaml` (`inertia`) — *لماذا يتوقف الصندوق الذي دفعته؟*
  - `lesson-plane-2.yaml` (`galilean-frame`) — *لماذا يميل الخيط في الحافلة؟*
  - `lesson-plane-3.yaml` (`second-law`) — *دفعتان مختلفتان، أيّ تسارع؟*
  - `lesson-plane-4.yaml` (`action-reaction`) — *من يدفع من؟*
  - `lesson-plane-7.yaml` (`chronophotography`) — *آلة صوّرت الحركة: ماذا نعرف؟*
  - `lesson-plane-8.yaml` (`energy-conservation`) — *بأي سرعة يصل إلى الأسفل؟*
- **Lab missions 4–6:** Extended [`PlaneLabWorkbench.tsx`](../../src/components/labs/PlaneLabWorkbench.tsx) so `/mechanics/labs/plane/` includes all 6 missions.
- **`MathKeypad` rolled into vertical-fall `ExamRunner`:** Replaced the bare text field in [`ExamRunner.tsx`](../../src/components/exam/ExamRunner.tsx) with the approved `KeypadDisplayField` + bottom-docked `MathKeypad` (zero native OS keyboard, zero answer leak, auto-closes when advancing to next question).
- **Topic switcher & direct lab button on `/mechanics/`:** Updated [`src/lib/mechanics-path.ts`](../../src/lib/mechanics-path.ts) and [`src/components/mechanics/ChapterPath.tsx`](../../src/components/mechanics/ChapterPath.tsx) with:
  - Topic tabs: **«السقوط الشاقولي»** / **«قوانين نيوتن والمستوي»** (10-node 2×5 snake path each, keeping all 10 nodes visible at `1366×650`).
  - Prominent **«مختبر المستوي»** button linking directly to `/mechanics/labs/plane/`.
  - Honest computed counts on `/` (`14 دروس تفاعلية`, `5 تمارين تطبيقية` core path, plus extra practice grids).

## Tested
- `bun run lint` — **pass** (0 errors, 0 warnings)
- `bun run typecheck` — **pass** (`astro check`: 116 files, 0 errors, 0 warnings, 0 hints)
- `bun run test` — **pass** (9 files, 47 unit tests, including E04/E19/E24/E31/E48/E55 golden checks in [`tests/unit/plane.test.ts`](../../tests/unit/plane.test.ts))
- `bun run build` — **pass** (38 static routes built)
- `bunx playwright test tests/e2e/plane-stage-c.spec.ts tests/e2e/plane-stage-a.spec.ts tests/e2e/stage-c-vertical-fall.spec.ts --project=mobile-360` — **11 passed (13.6s)**:
  - Topic switcher and direct **«مختبر المستوي»** link on `/mechanics/`.
  - All 8 plane lessons, lab (missions 1–6), and 7 plane exams load with zero page scroll and zero internal codes at `390×844`.
  - Live Fix 0A check verifying identical `MathKeypad` keys and output across `E10` and `hailstone-fall`.
  - All 5 viewports (`360×640`, `390×844`, `768×1024`, `1366×650`, `1920×920`) pass with all 10 snake nodes visible at `1366×650`.

## Fixes Caught During Verification
- Quoted Arabic colons in `lesson-plane-4.yaml` (line 79) and `lesson-plane-7.yaml` (line 5).
- Closed `MathKeypad` on question advance/finish in `ExamRunner.tsx` so tapping the display on the next question opens it reliably.
- Tightened vertical padding in `ChapterPath.tsx` so all 10 desktop snake nodes fit cleanly inside `1366×650` after adding the topic switcher bar.

## Skipped
- Did not commit Stage C yet.
- Next chapters (**الكواكب والأقمار** — satellites & planets, and **حركة القذيفة** — projectiles) have not been started.
