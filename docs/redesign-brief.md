# Brief: lessons first, simpler UI, playful learning

This brief comes before the remaining phases. Where it conflicts with `docs/PLAN.md`, this brief wins.

## Why
The site is a step-by-step exercise solution. A student who has not met the topic cannot use it.
Problems seen on a 390 × 844 screen:
- E10 describes a situation but never shows the question.
- The step card sits below two figures, about two screens down.
- Internal names reach the student: F2, F9, E10, "المرحلة 1", "فحص العرض".
- Three buttons on the chapter page open the same exercise.
- The home page advertises 6 lessons, 30 patterns and 60 exercises. There is 1 exercise and no lesson.
- "شاهد" and "موجّه" look the same on the first steps.

## Read first
`AGENTS.md`, `docs/PLAN.md`, `docs/CHAPTER-mechanics.md`, `docs/verification.md`.
Source PDFs are in `docs/data/mechanic/` (fix the `docs/sources/` path in `AGENTS.md`).

## Skills
Use only: `frontend-design`, `shadcn`, `learning-experience`, `duo-gamification`, `mobile-ux-design`, `math-teacher`,
`animate`, `test-driven-development`, `browser-testing-with-devtools`.
From `duo-gamification` take only feedback, progression, difficulty ramp and anti-grind.

## Do not break
Keep `src/engine` and its tests. This is a new learning and UI layer on top of it.
All AGENTS.md rules stay: RTL math, one source of numbers, physics rules, short text.

## The learning order (per topic)
**مشكلة → توقّع → جرّب → القاعدة → تحقّق → مثال محلول → أنت**

A student opens a lesson, meets a real problem, guesses, plays with it, gets the name and formula,
answers small checks, watches one worked example, then solves alone. Exercises come after their lesson.
A student who already knows the topic can take a 3-question test and skip.

## Lessons for السقوط الشاقولي (build these)
| # | Opens with the problem | The student does | Ends able to |
|---|---|---|---|
| 1 | لماذا لا يستمر المظلي في التسارع؟ | picks a v(t) curve, then runs the fall | describe the two regimes |
| 2 | ما الذي يشدّه وما الذي يقاومه؟ | drags force arrows; submerges a sphere | draw P, Π and f at any instant |
| 3 | كيف نتنبأ بسرعته؟ | applies the second law, projects, builds the equation | write the differential equation |
| 4 | إلى أين تصل السرعة؟ | changes m and k, watches v_l | derive v_l |
| 5 | كيف نقرأ ذلك من بيان؟ | uses tangent and asymptote tools | read a0, τ, v_l and find k |
| 6 | وماذا لو أزلنا الهواء؟ | switches to vacuum, compares curves | solve free fall |

Lesson 3 uses E10's situation; the E10 exercise follows lesson 5.

## Lesson format
- Lessons are data in `src/content/chapters/mechanics/lessons/`, checked by a Zod schema.
- One `LessonPlayer` renders them. Screen types: `hook`, `predict`, `explore`, `name`, `check`, `worked`, `recap`.
- 6 to 10 screens per lesson. One idea and one action per screen.
- A wrong answer gets the reason, then another try. It never costs anything and never ends the lesson.
- Progress is saved on the device; leaving and returning resumes at the same screen.
- Adding a lesson must not need new page code.

## UI rules
- Design for 390 × 844 first. On every interaction screen the figure, the question and the choices are
  visible together. The main button is fixed at the bottom. One main button per screen.
- Inside a lesson or exercise: hide the site header and footer; show close, progress bar, content, button.
- An exercise shows the statement and the current question at all times. The statement can collapse.
- Replace pattern tabs and mode tabs with one path: the app decides what comes next.
  "أعطني أرقاماً جديدة" appears after solving.
- The chapter page is a vertical path: lesson → practice → lesson → practice → exam exercise, with one
  obvious "continue" button.
- No internal codes or build phases in the UI. Students see Arabic titles.
- Counts shown to students are computed from published content. Unbuilt items say "قريباً".
- Remove the `rtl-check` link from navigation (keep the page for tests, not for production).
- Progress badge reads in Arabic order: «0 من 8» (never «8 / 0»).

### Shared screen shell layout rules (approved in Stage B)
**Lesson and exercise screens:**
1. No page scroll. Shell is a `100dvh` grid: progress bar (`auto`), content (`1fr`, `min-height: 0`), action button (`auto`).
2. Figures scale to the remaining height (SVG `viewBox`, `max-height: 100%`), with no fixed pixel heights. Remove large empty gaps.
3. From `1024px` wide: two columns, max width about `1100px`. Figure on one side; question, choices and button on the other. Below `1024px`: one column.
4. On the predict screen, all three graph choices are visible without scrolling.
5. If a `360×640` screen cannot fit everything, only the content area scrolls and the button stays fixed. No text below `16px`.

**Chapter path:**
6. No inner scroll box (no double scrollbars).
7. From `1024px`: arrange the nodes as a snake, 4 per row, with the current lesson and «متابعة» beside it. All 8 visible at `1366×650` and larger.
8. On phones, keep the vertical path with normal page scroll, opened at the current node.

## Playful style
- Audience is 17-18 years old: lively, not childish.
- Rounded shapes, one bright accent per module, large tap targets, pressed-button feel.
- Feedback within 100 ms: colour, icon, short movement, one sentence why.
- A short celebration when a lesson or pattern is mastered, not after every tap.
- One small original character for the opening problem and feedback. No copy of any app's mascot or art.
- Progress = lessons finished and patterns mastered.
- **Do not add:** hearts or energy, leagues, leaderboards, shop or power-ups, daily-streak pressure, XP that
  rewards repeating easy items. No sound.
- Exam exercises and the mock exam stay calm and look like the exam.
- Respect reduced motion.

Update `docs/PLAN.md` to match (section 1 currently bans celebrations, and no phase lists lessons).

## Stages. Stop after each one and wait for my approval.

**Stage A: design only.**
1. `git status`. If there is uncommitted Phase 2 work, commit it separately and tell me what it contains.
2. Write a short audit of the current screens at 390 px, with screenshots.
3. Build a `/design/` page with static versions of four screens: chapter path, lesson predict screen,
   lesson explore screen, exercise question screen. Offer two visual styles.
**STOP.**

**Stage B: one complete slice.**
Lesson player, lesson 1, lesson 3, the E10 exercise in the new layout, the new chapter path.
**STOP.** I will try it on a phone and give it to a student.

**Stage C: the rest of falling bodies.**
Lessons 2, 4, 5, 6, then the remaining Phase 2 patterns and exercises, in the same path.
**STOP.**

## Done means
- `astro check`, `vitest run` and Playwright pass.
- A Playwright test proves that at 390 × 844 the question, figure, choices and button are in view on
  every interaction screen.
- A test fails if visible text contains a pattern or exercise code, or "المرحلة".
- Screenshots of every screen are in `docs/walkthroughs/`, and you have looked at them.
- End with: built, tested, skipped, open questions.
