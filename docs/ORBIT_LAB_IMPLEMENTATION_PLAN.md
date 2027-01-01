# Orbit Lab — Engineering, Interaction, Physics, and Learning Implementation Plan

> **Target repository:** `obsessedwithweb/physic-bac`  
> **Target route:** `/mechanics/labs/orbits/`  
> **Primary implementation:** `src/components/labs/OrbitLabScene.tsx` and `src/components/labs/OrbitLabWorkbench.tsx`  
> **Document purpose:** A build specification for an autonomous coding agent. This is not a brainstorming note or a request for a mock-up. Implement the approved scope in the existing application, using its current architecture and engineering rules.

---

## 0. Executive brief

The orbit lab should evolve from a visually polished Newton's-cannon experiment into a reliable, instrument-like, interactive orbital mechanics workbench for Algerian Baccalaureate physics students.

The lab must let a student configure a physical experiment, predict what will happen, run it, inspect the motion at any time, reveal the relevant vectors and measurements, compare cases, and understand why the result follows from the physical model.

The work must improve three dimensions together:

1. **Scientific correctness:** every displayed trajectory, vector, measurement, mission result, and graph must come from the tested TypeScript physics engine.
2. **Interaction quality:** the student must be able to inspect the scene using camera navigation, timeline controls, parameter controls, and optional scientific overlays without controls fighting one another.
3. **Learning quality:** new controls must make a physical idea easier to discover or verify. Do not add controls merely because a simulation product would conventionally have them.

This is an extension of the existing product, not a rewrite. Preserve the deep-space visual identity, Arabic-first RTL presentation, mobile-first learning shell, existing mission model, eight orbit lessons, local progress model, and the existing SVG/Canvas implementation approach.

### Definition of success

A student can use `/mechanics/labs/orbits/` to do all of the following without a teacher:

- Configure altitude and initial velocity, predict the outcome, and verify the prediction.
- Understand the difference between a radial velocity component and a tangential velocity component.
- Observe impact, approximately circular motion, an elliptical orbit, and escape using engine-derived trajectories.
- Pause and seek to a particular simulation time, step through nearby moments, and inspect the satellite's state.
- Zoom and pan without changing the physics or accidentally dragging the satellite.
- Toggle scientifically meaningful vectors and read their values and directions.
- Compare two or more parameter configurations without confusing their trajectories.
- Complete all five existing orbital missions through controls that can actually reach valid solutions.
- Complete the unknown-planet-mass experiment by using orbital measurements and the Kepler graph rather than guessing a hidden answer.
- Investigate geostationary conditions in a view that actually communicates Earth's rotation and the satellite's ground track.

The finished experience must remain usable on a 360 × 640 screen and must not require WebGL, a remote service, or an account.

---

## 1. Repository contract and authority

### 1.1 Read these files before changing code

The implementation agent must read the current versions of these files in the checked-out repository, even though this plan summarizes important constraints:

- `AGENTS.md`
- `README.md`
- `docs/PLAN.md`
- `docs/CHAPTER-mechanics.md`
- `docs/verification.md`
- `docs/satellites-brief.md`
- `docs/walkthroughs/satellites-stage-2.md`
- `docs/walkthroughs/satellites-stage-3.md`
- `docs/walkthroughs/satellites-stage-4.md`
- `.agents/skills/frontend-design/SKILL.md`
- `.agents/skills/learning-experience/SKILL.md` and its required references
- `.agents/skills/math-teacher/SKILL.md` and only the relevant mathematics references
- `.agents/skills/animate/SKILL.md`
- `.agents/skills/mobile-ux-design/SKILL.md`
- `.agents/skills/browser-testing-with-devtools/SKILL.md`
- `.agents/skills/test-driven-development/SKILL.md`
- `.agents/skills/shadcn/SKILL.md`

Read the current files rather than relying on copied excerpts. The branch may have moved since this plan was written.

### 1.2 Non-negotiable architecture rules

These rules are inherited from the repository and are binding:

- `src/engine/` is pure TypeScript. It must not import React, the DOM, browser APIs, or UI components.
- Physics calculations live in the engine, not in JSX, SVG expressions, event handlers, or CSS.
- The same engine result must drive the trajectory, telemetry, vector overlays, graph data, and mission checker. Never maintain parallel hand-written formulas in the UI.
- Keep SI units inside the engine. Convert units only in display/input adapters.
- The UI is Arabic-first and RTL-native. Mathematical expressions, axis coordinates, and scientific unit strings must remain correctly isolated LTR where appropriate.
- Do not put Arabic text inside KaTeX formulas, including `\text{}`. Keep Arabic labels in HTML/SVG text outside formulas.
- Keep the established physics vocabulary and all physics rules in `AGENTS.md` and `docs/CHAPTER-mechanics.md`.
- Every interactive scene must work with touch and keyboard.
- Respect `prefers-reduced-motion` rather than merely changing animation speed.
- The lab's dark space scene remains dark in both application themes. Exam diagrams remain on the repository's forced-light exam paper.
- Keep the current SVG + Canvas approach. Do not add a 3D renderer, a general-purpose physics engine, a charting library, or a computer algebra system for this work.
- Maintain approximately 60 fps on a mid-range Android phone. Use one animation loop per visible lab and stop it when the scene is off-screen or the document is hidden.
- No external network request is required at runtime. The lab must work as a static site.
- Do not introduce hearts, energy, streak pressure, XP grinding, leaderboards, shops, sounds, or generic game rewards. The product's brief explicitly rejects those mechanics.

### 1.3 Existing design and technology decisions to preserve

- Astro 7 static output, React islands, TypeScript, Tailwind 4, shadcn components, KaTeX, Vitest, and Playwright.
- `OrbitLabScene` is hydrated inside `OrbitLabWorkbench` at `/mechanics/labs/orbits/`.
- The scene uses an SVG for Earth, satellite, force arrow, and launch vector; a Canvas draws stars and trajectory history.
- The orbit engine is in `src/engine/physics/orbits.ts`.
- Existing mission specifications live in `src/engine/missions/orbits.ts`.
- Existing teach-back misconception checks live in `src/engine/teach/orbits.ts`.
- Existing mission and teach completion persistence lives in `src/stores/progress.ts`.
- There are already eight satellite lessons and 17 satellite exam exercises. Do not duplicate their content inside the free lab.

### 1.4 Baseline safety procedure

Before coding:

1. Run `git status --short` and inspect the current branch and `HEAD`.
2. Do not discard, overwrite, reset, stash, or reformat unrelated user changes.
3. Inspect the current versions of every file listed in the implementation map below.
4. Confirm whether the five issues recorded in Section 2 are still present. Reproduce them with tests before fixing them.
5. Record the baseline outputs for lint, typecheck, unit tests, build, and the orbit E2E tests.
6. If a baseline test is already failing, identify whether it is caused by this work or was already failing. Do not conceal pre-existing failures.
7. Work in small, logically separated commits if the agent's environment supports commits. Do not commit unrelated user work.

Do not stop to ask for permission between every phase. Execute the plan end-to-end unless an actual unresolved product or physics decision makes safe implementation impossible. Document any genuine blocker and continue with independent work.

---

## 2. Current implementation audit and confirmed defects

The following observations were made against the repository's documented implementation and source files. Re-check each one at the current `HEAD`; preserve fixes that may already have landed.

### 2.1 Critical: the geostationary mission cannot be configured through the current altitude slider

In `OrbitLabScene.tsx`, the free-lab altitude slider has historically used:

```tsx
min={200}
max={6000}
step={100}
```

The `geo-algiers` mission starts at 12,000 km and its valid geostationary solution is around 35,800 km altitude. The mission checker expects a near-24-hour circular orbit, prograde motion, and an equatorial plane. The slider cannot reach the correct altitude from its UI range.

**Required outcome:** the free-lab altitude input must support the ranges needed by all supported missions and bodies. Do not solve this with a hard-coded `max=40000` alone if the selected body or mission requires another range. Use body-aware and mode-aware bounds, with a safe general range and meaningful presets.

### 2.2 Critical: controls exist without corresponding visible physical effects

The current scene has controls/state for:

- `prograde` / retrograde direction;
- `latitudeDeg` / equatorial versus Algiers latitude;
- satellite mass (`satMassKg`);
- playback speed;
- altitude and tangential launch speed.

The snapshot passes several values to mission checkers, but the core 2D orbital path does not necessarily react to all of these controls. In particular, a student can change direction, latitude, or mass without seeing the corresponding physical consequence in the main scene.

**Required outcome:** every visible control must either:

- cause a truthful, visible consequence in the scene or its scientific instruments; or
- be clearly disabled/hidden in contexts where it has no meaningful effect.

Examples:

- Prograde/retrograde must reverse the direction of motion relative to Earth's rotation, not only change a label.
- Satellite mass must alter gravitational force magnitude while leaving gravitational acceleration and ideal orbital trajectory unchanged for the same initial velocity and position.
- Equatorial/inclined plane selection must affect the orbit-plane representation and ground track, not just a mission boolean.

### 2.3 High priority: the unknown-planet mission is a guess field, not the documented experiment

The `weigh-unknown-planet` mission asks the student to use two satellites and the graph of `T²` against `r³`, infer the central body's mass, and enter a mass guess. The current workbench exposes a mass input, but the student is not given the complete measurement/plot interaction that makes the mission a real experiment.

**Required outcome:** implement the actual experiment:

1. Show at least two satellites with known orbital radii and measured periods around an unknown central body.
2. Generate the corresponding `(r³, T²)` data points from the hidden engine mass.
3. Let the student inspect or select the data points and determine the graph's slope.
4. Let the student construct/read the straight-line graph using the project's graph conventions.
5. Convert slope into mass using the engine's tested relationship.
6. Accept the result within the mission's documented tolerance, currently ±3% unless a repository test or verified source requires another tolerance.

Do not reveal the hidden mass in the UI before the student submits the answer. Do not invent data points in JSX.

### 2.4 High priority: prediction selection is not completed as a learning loop

The scene can require a guess before launch, but the selected outcome must be compared with the observed outcome after the simulation. Merely requiring a radio choice is not enough.

**Required outcome:** after the outcome becomes observable, show:

- the student's chosen prediction;
- the actual engine outcome;
- whether they matched;
- a concise reason connected to the parameters (energy, speed relative to circular/escape speed, angular momentum, and/or impact radius as relevant).

Keep feedback reason-first and non-punitive. A wrong prediction does not cost progress or prevent another attempt.

### 2.5 Medium priority: completed mission status is not initialized from persistent progress

The workbench has historically initialized `doneIds` as an empty local array even though mission completions are written through `markMissionCompleted()` in `src/stores/progress.ts`.

**Required outcome:** initialize and subscribe to visible completion state through the existing `useLessonProgress()` / lesson progress store. A reload must not erase completion indicators. Preserve backwards-compatible progress decoding.

### 2.6 Other issues to re-evaluate during the audit

- The scene historically selected the visual scale from a clamped apoapsis radius. Highly eccentric ellipses can be clipped or shown misleadingly.
- Impact and escape paths historically used a fixed RK4 horizon (`dt=20`, `maxSteps=420`). This may be too short for high-altitude or long-duration trajectories and is not sufficient for arbitrary timeline seeking.
- A fixed orbital scale and a satellite icon enlarged independently can make the drawing look to scale when it is not. Keep clear labels and a scale indicator.
- Earth is the only procedural body visual even though the engine has Earth, Mars, Jupiter, Saturn, and Sun.
- The telemetry currently has only a small subset of the scientifically useful values.
- The gravity vector display is an acceleration-scaled arrow. If the UI calls it gravitational force, its length must also account for satellite mass. Distinguish `g`/`a_n` from `F_g` explicitly.
- The prediction control may retain an old guess after parameters change. A new experiment configuration must invalidate or explicitly preserve the previous prediction as an archived attempt.
- Changing a physics parameter while a run is paused or launched must have predictable semantics. Never let the UI display a new input beside an old trajectory without indicating that the trajectory is stale.
- Reset, launch, pause, seek, parameter edit, mission switch, and body switch must reset or preserve the trail/readouts consistently.
- `requestAnimationFrame` and Canvas work must stop when the document is hidden as well as when the scene is outside the viewport.
- Reduced motion must not simply run the same animation at half speed. Offer a static or step-through mode.

---

## 3. Product principles and learning objectives

### 3.1 Primary user

An Algerian final-year secondary-school student studying physics independently, often on a phone, who needs to connect formulas and exam methods to observable physical behaviour.

The student may not know the mathematical language of orbital mechanics yet. UI copy must be clear Modern Standard Arabic, use the chapter glossary vocabulary, and introduce one new concept at a time.

### 3.2 Learning objectives the controls must support

The free lab is not required to teach the full chapter from scratch; the eight lessons do that. It must reinforce and let students independently explore these concepts:

1. **Newton's cannon / permanent fall:** gravity continuously bends the satellite's path; the satellite is not outside gravity.
2. **Universal gravitation:** `F_g = GMm/r²`; field strength/acceleration varies with distance as `1/r²`.
3. **Circular motion:** for a circular orbit, `a_n = v²/r` and gravity supplies the required normal acceleration.
4. **Circular orbital speed:** `v_c = √(GM/r)`; satellite mass cancels from the ideal circular-speed expression.
5. **Orbital period:** `T = 2π√(r³/(GM))`.
6. **Kepler's third law:** `T²/r³ = 4π²/(GM)` for satellites orbiting the same central body.
7. **Kepler's first and second laws:** ellipses have a central body at a focus; equal areas are swept in equal times; speed changes along an ellipse.
8. **Geostationary orbit:** circular orbit, equatorial plane, same direction as Earth's rotation, and period equal to Earth's sidereal rotation period.
9. **Reference frames:** the same satellite can look different in an inertial frame and an Earth-rotating frame.
10. **Conservation:** specific orbital energy and angular momentum are useful diagnostics, not decorative numbers.

### 3.3 Interaction rules

- Every important experiment begins with a question or prediction, not a wall of controls.
- A slider must have a value label, unit, and a sensible range.
- A control must have an explanatory label. Avoid internal names such as `prograde`, `e`, or `mu` as the only visible label.
- If a student changes a parameter after launch, the application must explain whether it is resetting the experiment, editing the next launch, or changing a live physical quantity.
- Use progressive disclosure. The default scene should remain simple; advanced controls belong in a labelled expandable panel.
- Avoid accidental manipulation: camera pan must not be confused with initial velocity adjustment.
- Use one obvious primary action at a time.
- All mission goals and failure messages must name the next useful physical adjustment, not merely say that the answer is wrong.
- Use the same Arabic wording for an action throughout the flow. For example, the button, confirmation, and feedback for launching should all use a consistent verb.

### 3.4 Product non-goals

Do not build these as part of this plan:

- A full 3D solar-system renderer.
- WebGL, Three.js, Babylon.js, or a 3D physics dependency.
- Real-world satellite ephemerides, live orbital tracking, or network-loaded astronomical data.
- Atmospheric drag, thrust, burns, multi-body gravity, perturbations, oblateness/J2, relativistic corrections, or lunar perturbations. These are outside the idealized two-body chapter unless separately approved later.
- Arbitrary free-form spacecraft control after launch that teleports the satellite and breaks conservation laws.
- Multiplayer, accounts, leaderboards, XP, sounds, daily streaks, or monetization.
- An AI tutor or chat interface.
- Replacing the eight lesson experiences or the 17 satellite exam exercises.

A later extension may add a controlled impulse/Δv experiment, but it must be an explicitly modelled physical impulse rather than an arbitrary drag-to-teleport interaction.

---

## 4. Proposed experience architecture

### 4.1 Three independent state domains

Do not combine camera, physics, and playback into one component state object. They have different lifecycles and must not accidentally affect one another.

#### A. Physics configuration/state

Includes:

- central body;
- initial altitude / initial radius;
- initial speed;
- velocity direction components;
- satellite mass;
- orbital-plane parameters needed by the current view;
- mission-specific experimental setup;
- current physics result / derived orbital elements.

This is the state that is validated by missions and calculated by the physics engine.

#### B. Camera/view state

Includes:

- zoom scale;
- pan offset;
- selected camera interaction mode;
- whether the view is currently auto-fit or manually adjusted;
- active view mode where relevant (inertial top-down, Earth-rotating ground track, optional orbital-plane side view).

Camera changes must never alter physics configuration, telemetry, mission checks, or progress.

#### C. Playback state

Includes:

- simulation time;
- running / paused;
- playback multiplier;
- selected time range;
- whether the timeline is being dragged;
- whether the current frame is an exact engine state or an interpolated visual frame.

Playback changes must never alter the initial orbital configuration.

### 4.2 Recommended component boundaries

Use these as a target decomposition. Follow existing project conventions and avoid making components for one-line wrappers.

```text
src/components/labs/orbits/
  OrbitLabScene.tsx              # composition root; minimal orchestration
  OrbitViewport.tsx              # responsive SVG + Canvas stage
  OrbitCamera.ts                 # pure camera math: transform, zoom anchor, fit, pan
  useOrbitCamera.ts              # React pointer/wheel/pinch interaction adapter
  OrbitPlaybackControls.tsx      # play/pause/reset/step/speed
  OrbitTimeline.tsx              # seekable time scrubber + event markers
  OrbitLaunchControls.tsx        # altitude, speed, direction, body
  OrbitVectorLayers.tsx          # optional vector drawing / labels
  OrbitTelemetry.tsx             # live values, units, orbit diagnostics
  OrbitLayerControls.tsx         # trail, vector, label, marker visibility
  OrbitMissionPanel.tsx           # current mission, progress, verification feedback
  OrbitPredictionPanel.tsx        # predict / compare actual outcome
  OrbitComparisonPanel.tsx       # run comparison and legend
  OrbitKeplerExperiment.tsx       # unknown-body mass experiment and plot
  OrbitGroundTrack.tsx            # geostationary / Earth-fixed view
  OrbitBodyVisual.tsx             # body-specific visual selection
  orbit-lab-types.ts              # UI-only shared types where needed
```

The existing `OrbitLabScene.tsx` may be kept as the primary file if decomposing it would create unnecessary churn. The key requirement is separation of responsibilities, not exact filenames.

Keep pure domain calculations in:

```text
src/engine/physics/orbits.ts
src/engine/missions/orbits.ts
src/engine/teach/orbits.ts
```

Add focused engine modules only where a responsibility is clearly distinct, for example:

```text
src/engine/physics/orbit-elements.ts
src/engine/physics/orbit-trajectory.ts
src/engine/physics/ground-track.ts
src/engine/measure/orbit-graphs.ts
```

Do not create a second competing orbit model.

### 4.3 Component ownership

- `OrbitLabWorkbench` owns the selected mission, mission UI state, mission snapshot, mission completion subscription, and the unknown-body answer submission.
- `OrbitLabScene` owns the active simulation presentation and coordinates configuration, playback, camera, and overlays.
- The pure engine owns the physical truth.
- A camera hook owns pointer/wheel/pinch state and transforms.
- Persistent progress remains in the existing progress store.
- Lesson screens may pass controlled parameters to the shared scene, but the free lab must expose the full intended control set.

Ensure the scene can still run in compact lesson mode. Do not accidentally expose the advanced free-lab UI inside every lesson screen.

---

## 5. Camera and viewport system

### 5.1 Goal

Turn the existing fixed SVG stage into a navigable scientific viewport with:

- zoom in and zoom out;
- wheel zoom;
- pinch zoom on touch devices;
- pan by dragging an empty part of the viewport;
- a fit-orbit / fit-scene action;
- reset-camera action;
- optional small zoom presets (for example `1×`, `2×`, `4×`) if they are genuinely useful;
- a visible indication when the camera is manually zoomed/panned.

Camera operations are visual only. They must never modify altitude, speed, orbit classification, mission state, or simulation time.

### 5.2 Coordinate model

The existing stage uses a 520 × 340 SVG viewBox. Keep a stable logical viewport, but formalize world-to-screen conversion.

Recommended camera shape:

```ts
export interface OrbitCameraState {
  zoom: number
  panX: number // logical viewport pixels
  panY: number // logical viewport pixels
  mode: "auto-fit" | "manual"
}
```

Keep a base metres-to-logical-pixels scale separate from camera zoom:

```ts
interface OrbitViewportTransform {
  basePxPerM: number
  zoom: number
  panX: number
  panY: number
  centerX: number
  centerY: number
}
```

The pure camera module should provide operations such as:

```ts
worldToScreen(point, transform)
screenToWorld(point, transform)
zoomAtPointer(camera, pointer, nextZoom, viewport)
panBy(camera, delta)
fitBounds(bounds, viewport, padding, minZoom, maxZoom)
clampCamera(camera, bounds, viewport)
```

Use one transform source for the Earth, trajectory, satellite, vector arrows, orbit labels, and position markers. Do not separately scale individual SVG elements with ad hoc formulas.

### 5.3 Zoom behaviour

- Mouse wheel zooms around the pointer location, not around the centre of the scene.
- Buttons zoom around the viewport centre.
- Pinch zoom anchors at the midpoint of the two active touch points.
- Preserve the world point under the zoom anchor to avoid the scene appearing to jump.
- Clamp zoom to a documented safe interval. Start with a conservative range such as `0.5×` to `8×`, but verify it against body labels, enlarged satellite marker, very large orbits, and mobile usability. Do not treat those values as immutable if testing reveals a better range.
- Use a smooth immediate response rather than a long inertial tween. Camera motion should feel precise.
- Provide a clear `إعادة ضبط العرض` action.
- The `ملاءمة المدار` action must calculate the bounding box from the engine-derived orbit/trajectory, include the central body and appropriate padding, and fit it to the current viewport.
- When physics parameters change and the trajectory changes, do not unexpectedly reset a manually positioned camera. Offer auto-fit when the new trajectory is outside the view or when the student asks for it.

### 5.4 Pan behaviour

- Dragging empty stage space pans the camera only when the user is in the camera interaction mode.
- The pre-launch velocity handle remains a separate draggable control with its own pointer capture.
- Dragging the satellite after launch must not teleport it or change the physical state.
- If the student wants to inspect a point, use timeline seeking or point selection, not position dragging.
- Use pointer capture and handle pointer cancellation/lost capture.
- Support a visible hand/grab affordance and a keyboard method for camera movement or camera reset.

### 5.5 Avoid pointer gesture conflicts

The viewport has multiple possible interactions: launch vector dragging, camera pan, pinch zoom, and timeline scrubbing. Explicitly separate these interaction targets.

Recommended interaction rules:

- Drag the pre-launch velocity handle: change launch velocity components.
- Drag an empty viewport in pan mode: move camera.
- Pinch anywhere on the empty viewport: zoom camera.
- Drag the timeline thumb: seek simulation time.
- Tap a satellite marker while paused: select that time/measurement if point-selection mode is enabled.
- Never let the same pointer sequence change the launch speed and pan the camera.

Do not infer intent from a long list of fragile event conditions. Track an explicit pointer interaction state such as `idle | launch-vector | pan | pinch | timeline-seek`.

### 5.6 Stars and world layers

The star field is a background decoration, not a celestial object. It should normally remain screen-fixed while the orbital world pans and zooms. The orbit trail and body must share the world transform.

If the stars are rendered on Canvas and orbit history is also on Canvas, keep a clear separation between:

- viewport-fixed background stars;
- world-space historical trail and equal-time markers.

The SVG and Canvas must remain pixel-aligned under responsive resizing and device-pixel-ratio scaling. Continue using the established aspect-locked container approach. Add tests that compare a known world position against its Canvas and SVG coordinates at multiple viewport sizes and camera transforms.

### 5.7 Fit-to-orbit bounds

Calculate bounds from real engine trajectory samples or analytic orbit elements:

- circular: full circular radius;
- elliptical: full apoapsis extent, not a fixed clamp at `4.5 × body radius`;
- impact: trajectory through the actual impact event;
- escape: the current computed observation horizon, clearly distinguished from a mathematically infinite trajectory.

For a very large ellipse, do not hide the apoapsis to make the scene look nicer. Fit it, or display an honest cropped view with an indicator and a fit button.

The enlarged satellite icon remains enlarged independently of camera scale only if the visual has a consistent physical-scale disclaimer. Its position must remain physically mapped to world coordinates.

---

## 6. Launch configuration and satellite manipulation

### 6.1 General principle

The student should control the initial conditions, not directly drag a satellite to arbitrary positions after launch.

The current slingshot metaphor is good. Expand it into a more complete initial-condition editor:

- altitude / initial orbital radius;
- speed magnitude;
- direction relative to the local tangent;
- central body;
- satellite mass;
- optional presets for recognizable experiments.

After launch, the satellite is solver-driven. A student may pause and seek in time, but the current satellite marker must always correspond to the physical trajectory.

### 6.2 Altitude input

Provide both:

- a slider for fast exploration;
- a numeric input for precise values.

Requirements:

- Show `km` and a LTR-isolated numeric value.
- Validate the altitude against the selected body's radius and the active experiment's supported domain.
- Allow values needed for low Earth orbit and geostationary orbit.
- Use body-aware presets where appropriate.
- If the current mission has a target altitude, do not lock the slider to the answer. The student must still explore around the target.
- Use mission-specific ranges only as a convenience, not as a way of forcing a pass.
- Validate that the resulting initial radius is greater than the central body radius.

Recommended Earth presets:

- Low orbit example: `400 km`.
- Medium example: `2,000 km`.
- Geostationary altitude example: approximately `35,786 km`.

The preset values should be derived from a verified engine constant/calculation where the number is itself a physical result. A preset label may show a rounded familiar value, but the orbit must be recalculated from the engine.

### 6.3 Speed input

Provide a slider and numeric field, with a display unit of `km/s`.

For the selected body and altitude, show calculated reference speeds:

- circular speed `v_c`;
- escape speed `v_esc`.

These are reference markers, not automatically selected answers. Students should still be able to set a speed below, between, or above them.

Use the engine for both values. Make the slider range wide enough to include physically meaningful cases for the current body and altitude. A fixed 4–12 km/s range is not appropriate for every body and every altitude.

A slider should not silently clamp a numeric value without showing the clamp or validation error.

### 6.4 Launch direction control

Add an optional direction control in the free-exploration mode. Default direction remains tangential so the existing Newton's-cannon lesson and existing mission behaviour are unchanged.

Define the angle unambiguously:

- `0°`: local tangential direction;
- positive angle: velocity gains an outward radial component;
- negative angle: velocity gains an inward radial component.

For an initial speed magnitude `v` and angle `β` relative to the local tangent:

```ts
vTangential = v * Math.cos(betaRadians)
vRadial = v * Math.sin(betaRadians)
```

The coordinate convention must be documented in the engine. At the default launch position `(0, r0)`, use a consistent sign convention so tangential prograde motion is the existing positive horizontal direction and outward radial motion is positive along the initial radius.

UI requirements:

- Show the velocity vector and its radial/tangential components.
- Show the angle arc and the current angle.
- Make the launch vector draggable in the SVG with pointer capture.
- Keep a slider/numeric alternative for keyboard and precision input.
- Provide an easy reset to tangential launch.
- Show a concise explanation that a radial component changes the orbit's shape and the initial rate of approach/recession.

Do not ship the visual angle control until the engine correctly supports non-tangential initial velocity. A rotated arrow alone is not implementation.

### 6.5 Satellite mass

Replace the current two-option mass toggle with a continuous or multi-step slider plus numeric readout.

Requirements:

- Choose a meaningful classroom range, for example `100 kg` to `5,000 kg`, and verify it fits the UI and mission contexts.
- Show gravitational force `F_g` changing with mass.
- Show gravitational acceleration `g(r)` / normal acceleration `a_n` staying unchanged when initial conditions and central body remain fixed.
- The ideal orbital trajectory must remain unchanged when only satellite mass changes.
- Use distinct labels for force and acceleration. Never label an acceleration-scaled arrow as force.

An excellent interaction is a before/after comparison: double the satellite mass and compare `F_g` with `a_n` and the path. Keep it calm and scientific, not gamified.

### 6.6 Central-body selector

Expose the central bodies already provided in `BODIES` when the free-exploration context supports them:

- Earth;
- Mars;
- Jupiter;
- Saturn;
- Sun.

Do not expose a body option that the visual or physics model cannot handle truthfully.

Requirements:

- Changing body resets or explicitly reconfigures the initial orbit. Never carry over a trajectory computed for the previous body.
- Keep altitude and radius distinct: `r = R + h`.
- Recompute all reference speeds, period, gravity, and orbit bounds from the selected body's mass and radius.
- Display a body-specific SVG visual or an honest stylized representation.
- If the view is not to scale, show `ليس بالمقياس` or a more precise scale label.
- Earth-only features such as Algeria, sidereal rotation, and geostationary labels must not be shown for Mars/Jupiter/Saturn/Sun unless a corresponding model is implemented.
- Keep the Sun's rotation/reference-frame limitations explicit because the current model has `rotationPeriodS: 0`.

Do not download new imagery at runtime. Prefer procedural SVG visuals consistent with the existing `ProceduralEarthSvg`, or store credited static assets locally if a real asset materially improves the experience.

### 6.7 Prograde and retrograde

The existing direction toggle must affect the signed tangential component of initial velocity and the resulting direction of motion.

- Prograde: same sense as the selected central body's rotation, where a rotation period is available.
- Retrograde: opposite sense.
- If the body has no defined rotation period, do not present a misleading prograde/retrograde comparison against that body's rotation.
- Mission checks must use the actual selected orientation/initial state, not an unrelated boolean that can disagree with the rendered direction.
- The visual orbit marker, velocity arrow, Earth rotation arrow, and ground track must agree.

---

## 7. Physics-engine expansion and correctness

### 7.1 Keep the engine as the single source of truth

All formulas below are requirements for the engine, not permission to duplicate formulas in React.

The engine must provide reusable outputs that the UI can render:

```ts
interface OrbitDerivedValues {
  radiusM: number
  speedMps: number
  altitudeM: number
  gravitationalForceN: number
  gravitationalAccelerationMps2: number
  circularSpeedMps: number
  escapeSpeedMps: number
  periodS: number | null
  specificEnergyJPerKg: number
  specificAngularMomentumM2PerS: number
  eccentricity: number
  periapsisM: number | null
  apoapsisM: number | null
  orbitKind: "impact" | "circular" | "elliptic" | "parabolic" | "hyperbolic" | "radial"
}
```

Adapt naming to project style, but preserve explicit units in names or types. Nullable values must mean physically undefined/unavailable, not zero.

### 7.2 Existing circular model

Preserve and test these relationships:

```text
r = R + h
v_c = sqrt(G M / r)
v_escape = sqrt(2 G M / r)
T = 2 pi sqrt(r^3 / (G M))
F_g = G M m / r^2
g(r) = G M / r^2
a_n = v_c^2 / r
T^2 / r^3 = 4 pi^2 / (G M)
```

The function `v = √(GM/r)` is valid for a circular orbit only. Never use it to calculate speed at arbitrary points of an elliptical orbit. Use the elliptical model/vis-viva relation where appropriate.

### 7.3 General initial velocity state

The current engine method `EllipticOrbit.fromLaunch(...)` assumes a tangential initial launch. Keep it working for existing lesson/exam code and introduce a generalized initial-state method rather than breaking existing callers.

Suggested input:

```ts
export interface OrbitInitialState {
  xM: number
  yM: number
  vxMps: number
  vyMps: number
  centralBodyId: BodyId
  satelliteMassKg: number
}
```

The 2D engine should derive:

- specific orbital energy;
- signed specific angular momentum;
- eccentricity vector and magnitude;
- orbit orientation / periapsis direction;
- conic classification;
- periapsis and apoapsis where defined;
- the time-dependent state.

For a general two-body state, use the standard eccentricity vector:

```text
e_vec = ((v² - μ/r) r_vec - (r_vec · v_vec) v_vec) / μ
μ = G M
```

Use this to derive orbital elements rather than guessing an ellipse from speed alone.

The implementation must handle edge cases explicitly:

- nearly circular orbit;
- near-parabolic energy;
- hyperbolic escape;
- nearly radial motion / very small angular momentum;
- initial trajectory intersecting the body;
- numerical overflow / non-finite values;
- launch point inside the central body (reject as invalid input).

Do not classify every bound non-circular orbit as safe. A mathematically bound orbit may have a periapsis inside the body and therefore collide.

### 7.4 Exact classification versus educational tolerance

Separate physical classification from mission acceptance tolerance.

The current model historically uses a relative speed threshold around 1.5% to classify a circular orbit. This can be useful for a slider-driven educational task, but it must not make the underlying data claim an exactly circular conic when its eccentricity is nonzero.

Recommended separation:

- Engine classification uses a small numerical tolerance for circularity and otherwise preserves the actual conic/eccentricity.
- UI may display `دائري تقريباً` for a documented educational tolerance.
- Mission checker may accept a near-circular result within a specified tolerance.
- Telemetry still displays the real eccentricity.

Tests must ensure these concepts cannot disagree silently.

### 7.5 Trajectory solving

The current engine uses closed-form Kepler solving for bound circular/elliptic trajectories and RK4 for impact/escape trajectories. Preserve the tested closed-form path where possible.

For generalized direction:

- Implement a mathematically correct conic solver based on orbital elements for bound states; or
- use a carefully tested numerical integrator for generalized initial states where a closed-form path is not yet implemented.

Do not write an unverified approximate orbit curve for the direction feature.

For numerical integration:

- use an adaptive or carefully bounded integration interval appropriate to local orbital timescale;
- expose integration metadata such as step count and termination event;
- stop at impact, configured observation horizon, or a well-defined escape boundary;
- detect non-finite state values;
- preserve energy and angular momentum within an explicitly tested error budget over the simulation horizon;
- compare the integrator to closed-form circular/elliptic cases as a cross-check;
- never depend on browser frame rate to advance the physical integrator.

A deterministic engine call must return the same physical state for the same initial state and simulation time within the declared numerical tolerance.

### 7.6 Trajectory result shape

Provide one clear model for the simulation result. For example:

```ts
interface OrbitSimulationResult {
  initial: OrbitInitialState
  classification: OrbitClassification
  elements: OrbitalElements
  durationS: number
  termination: "period-complete" | "impact" | "observation-limit" | "invalid"
  events: OrbitEvent[]
  stateAt: (timeS: number) => OrbitState
  sample: (startS: number, endS: number, count: number) => OrbitState[]
}
```

A function-valued result is acceptable internally, but avoid storing non-serializable functions inside persistent progress or URL state. The engine may expose pure functions instead of closing over them if that better matches current architecture.

### 7.7 Impact and escape integration horizon

Remove the assumption that `20 s × 420 steps` is a universally valid simulation window.

- Bound orbit: derive an appropriate one-period or configurable multi-period window.
- Impact: integrate until the actual collision event, with a safe maximum guard.
- Escape: use a finite observation window and label it as such. The model must not imply that the finite drawn line is the entire infinite escape path.
- Very slow or high-altitude cases: allow adequate duration or explain the observation window.
- Mission-specific experiment durations may be configured by the mission, but the engine must remain responsible for the actual state values.

### 7.8 Mass, force, and acceleration semantics

For a point-mass two-body model:

- trajectory under a given initial position and velocity does not depend on satellite mass;
- gravitational force magnitude does depend on satellite mass;
- gravitational acceleration does not depend on satellite mass.

Tests must explicitly assert these statements.

Use separate derived values and labels:

- `F_g`: gravitational force on the satellite, N;
- `g(r)` or `a_n`: acceleration, m/s².

Do not use a single unlabeled arrow to represent both.

### 7.9 Engine purity and no duplicated calculations

- No React imports in engine files.
- No `window`, `document`, Canvas, SVG, or browser timing in engine files.
- No formula calculation in `OrbitTelemetry.tsx` or JSX render expressions beyond simple formatting.
- All derived values should be returned by engine functions.
- Unit conversions and formatting should use the existing units utilities.

---

## 8. Time, playback, and timeline

### 8.1 Required controls

Add:

- play;
- pause;
- reset experiment;
- previous simulation step;
- next simulation step;
- seekable timeline;
- playback speed choices;
- current simulation time display;
- optional event markers (impact, periapsis, apoapsis, period completion).

Playback speed can include values such as `0.25×`, `0.5×`, `1×`, `2×`, `5×`, and `10×`, but test the actual time horizon and usability before finalizing.

### 8.2 Simulation time versus wall-clock time

The timeline represents physical simulation time in seconds, minutes, or hours as appropriate. Playback speed only controls how quickly the simulation clock advances in real time.

Never multiply or mutate the underlying orbital parameters to fake faster simulation.

### 8.3 Deterministic seeking

Seeking to `t` must use the engine's state at `t`, not replay an arbitrary number of animation frames.

- The same time always produces the same position, velocity, acceleration, radius, and telemetry.
- Scrubbing while paused updates the scene immediately.
- Scrubbing while running should pause first or clearly define a stable drag behaviour; prefer pausing automatically when the thumb is grabbed.
- Releasing the thumb should not unexpectedly restart the simulation.
- Timeline labels must show a useful physical unit (`s`, `min`, `h`).
- The timeline must not have a zero-length range or NaN values for unbound/invalid trajectories.

### 8.4 Step controls

Previous/next frame should move by a defined `Δt` appropriate for the selected orbit and current zoom/learning objective.

- Use a fixed, documented simulation step in the active playback mode, not browser frame delta.
- Make the step size visible or discoverable (for example `Δt = 10 s`).
- A later enhancement may allow changing `Δt`, but do not add a second complex control without a clear teaching need.

### 8.5 Event markers

Where the engine can compute them reliably, show timeline/trajectory events:

- periapsis;
- apoapsis;
- impact;
- beginning/end of a period;
- equator crossing / ascending node if ground-track mode is implemented.

Do not infer event markers from rough screen positions. They must come from engine-derived event times or well-tested numerical root finding.

### 8.6 Animation loop and browser visibility

- Keep a single `requestAnimationFrame` loop for the visible lab.
- Advance simulation time using clamped wall-clock delta and selected playback speed.
- Stop RAF when the scene is off-screen and when `document.visibilityState !== "visible"`.
- Resume only according to a clear playback policy; if the page becomes visible again, do not unexpectedly launch an experiment that was paused.
- Do not call React state setters 60 times per second unless the display requires them. Use refs/direct SVG updates for the high-frequency position and update React telemetry at a lower, sensible cadence.
- Keep trajectory history bounded to avoid unbounded memory growth.

### 8.7 Reduced motion

When reduced motion is enabled:

- do not run continuous decorative motion automatically;
- allow the user to press play if that is still acceptable for the application, but provide a static/step-through alternative;
- avoid nonessential pulsing, star twinkle, glowing motion, and camera tweening;
- preserve the ability to inspect exact states through the timeline and step controls;
- do not silently change physical time by multiplying the model's playback rate by 0.5.

---

## 9. Scientific visualization layers

### 9.1 Layer toggles

Add a compact `ما يظهر في المشهد` / `طبقات العرض` section with independent toggles for:

- orbital path;
- historical trail;
- equal-time markers;
- position vector `r`;
- velocity vector `v`;
- gravitational force vector `F_g`;
- gravitational acceleration / normal acceleration `a_n`;
- optional radial and tangential velocity components;
- apsis markers for elliptical orbits;
- optional reference circle / circular-speed comparison.

Do not turn every option on by default. The default view should remain calm and readable. A sensible default may include path, trail, and the current velocity vector, while force/acceleration and other diagnostics are available on demand.

### 9.2 Vector direction and scaling

Every vector must:

- originate at the satellite's current physical position;
- point in the correct physical direction;
- use a distinct, consistent colour already aligned with the project's physics-vector tokens where applicable;
- have a clear label and a legend;
- remain legible at different camera zoom levels;
- avoid covering the satellite or its label.

Use a display scale for vector length. The rendered arrow length may be normalized for readability, but the UI must not imply that different physical vectors are directly comparable in magnitude unless they share a common scale.

If arrows are independently normalized, label them as direction indicators or use explicit scale controls. If the scene displays relative vector magnitudes, show the numerical magnitude alongside the arrow.

### 9.3 Vector semantics

- `r`: from central body centre to satellite.
- `v`: tangent to trajectory at the current instant.
- `F_g`: from satellite toward central body.
- `a_g`: from satellite toward central body, equal to gravitational field acceleration in this model.
- `a_n`: for circular motion, inward normal acceleration `v²/r`. For a non-circular trajectory, do not incorrectly label the total acceleration as `v²/r`; derive radial/normal and tangential components correctly if showing them.
- `v_r`: radial component.
- `v_t`: tangential component.

For central-force two-body motion, acceleration points toward the centre at every point. Speed varies on an ellipse; acceleration magnitude also varies with radius.

### 9.4 Telemetry panel

Provide a collapsible panel called something understandable to students, such as `القياسات` or `بيانات القمر`.

Show, where defined:

**Live state**

- altitude `h`;
- orbital radius `r`;
- speed magnitude `v`;
- radial velocity component;
- tangential velocity component;
- gravitational acceleration magnitude;
- gravitational force magnitude;
- simulation time.

**Orbit diagnostics**

- orbit classification;
- eccentricity;
- circular speed at current radius;
- escape speed at current radius;
- period (for bound elliptic/circular orbits);
- periapsis distance and altitude;
- apoapsis distance and altitude;
- specific orbital energy;
- specific angular momentum.

Do not show dozens of values in the default collapsed state. Start with a short set of live values; reveal advanced diagnostics only when expanded.

For values that are undefined (period for an unbound escape trajectory, apoapsis for an unbound trajectory), display `غير معرّف` / `لا ينطبق`, not zero or Infinity.

### 9.5 Units and formatting

- Use metres and seconds internally.
- Display orbital speed in `km/s` where appropriate.
- Display altitude in `km`.
- Display force in `N`.
- Display acceleration in `m/s²`.
- Display time in s/min/h based on magnitude, while retaining a precise value if required.
- Use existing `formatPlainNumber` / engine unit formatting where possible.
- Keep values LTR-isolated in the RTL UI.
- Use decimal comma consistently with the project's exam style.

### 9.6 Elliptical orbit markers

When the orbit is elliptic and bound:

- mark periapsis (`الحضيض`);
- mark apoapsis (`الأوج`);
- show the central body at a focus, not at the geometric centre of the ellipse;
- show the velocity vector changing with position;
- optionally show equal-time swept sectors;
- show a reference circle only when it helps compare the ellipse with a circular orbit.

The markers and geometry must be derived from orbital elements, not hand-positioned approximations.

### 9.7 Equal-time markers and swept-area sectors

Build on the existing equal-time strobe dots.

Add a user-selectable interval or a simple count of equal time divisions. For the ellipse lesson, show two sectors over equal time intervals at different orbital locations. The areas should be computed by the engine's `sweptArea()` function or an independently tested equivalent.

Requirements:

- show equal time intervals, not equal angular intervals;
- avoid making the sector areas appear equal if the underlying computed areas differ beyond numerical tolerance;
- label the time interval once;
- use calm, translucent fills and preserve the trajectory's visual hierarchy;
- allow the student to pause and compare near periapsis and apoapsis.

---

## 10. Central-body visuals and scale truthfulness

### 10.1 Visual component

The existing `ProceduralEarthSvg` is a good starting point. Extend it into body-specific visual rendering without turning the project into a 3D asset pipeline.

- Earth: preserve ocean, day/night shading, atmosphere, simplified continental shape, and Algeria marker where relevant.
- Mars: distinct reddish surface treatment and no Algeria marker.
- Jupiter: banded gas-giant treatment; do not imply a hard solid surface.
- Saturn: banded gas giant and a simple ring plane where useful; do not let the ring create false scale claims.
- Sun: luminous star body, no terrestrial atmosphere/continent labels.

A simplified SVG is acceptable if the page clearly represents the scene as a schematic. Do not imply photorealistic rendering or accurate surface detail.

### 10.2 Scale indicator

The current product correctly labels the satellite icon as enlarged. Preserve and strengthen this truthfulness.

- Keep central-body radius and orbital distance derived from real engine values.
- The satellite icon may use a minimum screen size for visibility, but label it as enlarged.
- If Earth/body size is also visually clamped for viewport usability, disclose `الرسم تخطيطي / ليس بالمقياس`.
- If only the orbit distance and body radius are to scale, state that precisely.
- Do not use a single vague scale label when multiple visual elements are intentionally not to scale.

### 10.3 Body-change reset semantics

Changing the central body invalidates the previous physical trajectory. Define one deterministic behaviour:

- stop playback;
- set a valid default altitude and speed for the new body;
- clear the trail and prediction result;
- reset or offer auto-fit camera;
- recompute telemetry and orbit classification;
- display a concise state-change notice if helpful.

Do not keep a trajectory from Earth and simply redraw it against Mars.

---

## 11. Earth rotation, reference frames, and geostationary experiment

This is a core educational feature, not optional decoration. It is also where the current direction/latitude controls need to become real.

### 11.1 Required view modes

For Earth-only experiments, provide two clearly named modes:

1. **مرجع قصوري (مركز الأرض ثابت):** Earth-centred inertial view. Earth does not rotate in the scene; the satellite moves along its orbit.
2. **مرجع مرتبط بالأرض:** Earth-fixed view. Earth rotates relative to inertial space, and the satellite's sub-satellite point / ground track moves relative to the surface.

Keep the default simple. A small switch/toggle is sufficient; avoid jargon-only labels without a short explanation.

### 11.2 Earth rotation

Use the existing Earth sidereal rotation period (`rotationPeriodS`, currently 86,164 s) where the model defines it.

Compute Earth rotation angle from simulation time in the engine/reference-frame model:

```text
thetaEarth(t) = thetaEarth0 + omegaEarth * t
omegaEarth = 2 pi / T_sidereal
```

Use a consistent sign convention and test prograde/retrograde cases.

The same playback time must drive the satellite's inertial position and Earth's rotation. Do not animate Earth on an independent wall-clock.

### 11.3 Ground track

Show the satellite's sub-satellite point relative to Earth in the Earth-fixed frame.

For the simple equatorial circular geostationary case:

- a prograde orbital period equal to Earth's sidereal period should produce a stationary ground point;
- a period mismatch should produce east-west drift;
- retrograde motion should produce the opposite apparent progression;
- an inclined orbit should show north-south variation and cannot remain over one fixed ground point.

For an inclined orbit, implement a well-defined orbital-plane projection and derive latitude/longitude from the orbit state using a tested coordinate convention. Do not fake inclination by moving a marker north/south independently of the trajectory.

A top-down 2D view may display the ground track on a simplified Earth map/disc. If a true latitude/longitude ground track is too involved for the initial 2D implementation, use a clear side/top projection and state its limitations. Do not label a schematic projection as a full 3D ground track.

### 11.4 Orbital-plane inclination

Support inclination as an experiment parameter only after its physical meaning is implemented.

- `0°`: equatorial orbit.
- non-zero inclination: orbital plane is tilted relative to Earth's equatorial plane.
- The scene must visibly show this relationship in a projected view.
- The ground track must show latitude excursion.
- Mission acceptance must use the same inclination value that the scene and engine use.

A future optional 3D-looking projection can be drawn with SVG geometry. It does not require a 3D renderer. It does require correct coordinate math.

### 11.5 Geostationary criteria

The engine checker and student-facing explanation must enforce all three conditions:

1. circular orbit;
2. orbit lies in the equatorial plane;
3. orbital direction is the same as Earth's rotation and the period equals Earth's sidereal rotation period.

The mission title `ثبّت قمراً فوق الجزائر العاصمة` is intentionally a challenge that cannot succeed at Algiers latitude. The interface must help students discover that the required orbit can only remain fixed over the equator, not over Algiers.

The student should be able to:

- set an inclination/latitude condition that prevents a fixed ground position;
- set a retrograde direction and observe the wrong apparent motion;
- use a period mismatch and observe drift;
- finally configure the valid equatorial, prograde, sidereal-period orbit and observe a stationary point.

Do not let the mission pass solely because three booleans were toggled. Check derived orbital conditions from the current configuration and the actual simulation model.

---

## 12. Prediction and experiment feedback

### 12.1 Prediction lifecycle

A prediction is attached to one exact experiment configuration.

Store a configuration fingerprint or equivalent derived key based on:

- central body;
- altitude / initial radius;
- speed magnitude and direction components;
- orbital plane parameters;
- other parameters that affect the predicted outcome.

Do not include camera zoom/pan, panel expansion, selected vector overlays, or playback speed in the physics fingerprint.

If a student edits a parameter before launch:

- either clear the prediction and ask for a new one;
- or preserve the old attempt as a named comparison and clearly mark it stale.

Do not silently compare an old guess to a new configuration.

### 12.2 Prediction result

After the engine has enough information to classify the experiment, display:

- `توقّعك`;
- `النتيجة الفعلية`;
- `صحيح` or `لم يطابق التوقّع`;
- one explanatory sentence and optionally a highlighted telemetry value.

Examples of reason-first feedback:

- Impact: the initial tangential speed is below the speed needed to maintain a non-intersecting orbit at the chosen radius, or the derived periapsis intersects the body.
- Circle: initial speed is within the configured circular tolerance at that radius and the trajectory has negligible eccentricity.
- Ellipse: total specific energy is negative, angular momentum is non-zero, and eccentricity is greater than the circular tolerance.
- Escape: specific orbital energy is non-negative (within the solver's declared parabolic tolerance) and the trajectory is unbound.

Use the actual engine diagnostics. Do not infer these explanations from speed thresholds alone when general launch direction is supported.

### 12.3 Non-punitive retry

- Wrong guesses do not cost progress.
- The student can change parameters, make another prediction, and launch again.
- A result banner should not cover the scene or mission controls.
- Keep the explanation short in the immediate feedback; an expandable `لماذا؟` may reveal more.

---

## 13. The five orbital missions

Keep all existing mission IDs stable unless there is a clear migration plan. Existing lessons and progress refer to them.

### 13.1 `circular-800km`

Goal: place a satellite into an approximately circular orbit at 800 km altitude.

Requirements:

- altitude can be configured to approximately 800 km;
- speed can be adjusted with sufficient precision;
- initial tangential launch remains the default;
- launch must actually occur before the checker passes;
- outcome/eccentricity must be within a documented mission tolerance;
- show why the result is circular using `v_c`, radius, or eccentricity.

Tests:

- initial mission state fails;
- a mathematically correct 800 km circular configuration passes;
- wrong altitude fails;
- correct speed at wrong altitude fails;
- a non-launched correct-looking configuration fails if launch is intentionally required.

### 13.2 `double-period`

Goal: double the orbital period of the reference circular orbit at 600 km.

The engine relationship is:

```text
T² ∝ r³
r_new / r_ref = cubert(4)
```

Requirements:

- use the reference body's physical radius and mass;
- configure the corresponding orbital radius and circular speed;
- compare actual period to `2 × referencePeriod` within an explicit tolerance;
- show the relationship in concise feedback;
- ensure the UI can reach the resulting altitude.

Tests:

- initial state fails;
- correct derived altitude/speed passes;
- doubling altitude instead of orbital radius does not accidentally pass;
- wrong speed/non-circular trajectory fails.

### 13.3 `geo-algiers`

Goal: discover that a geostationary satellite cannot remain fixed above Algiers and identify the three valid conditions.

Requirements:

- altitude control reaches the geostationary altitude;
- Earth rotation is driven by simulation time;
- prograde/retrograde changes actual apparent direction;
- inclination/latitude changes the ground track;
- valid equatorial prograde orbit with sidereal period remains fixed relative to Earth;
- the mission does not pass for an orbit over latitude 36° N;
- the explanatory UI makes the Algiers impossibility the point of the experiment, not an accidental failed input.

Tests:

- valid equatorial prograde sidereal orbit passes;
- inclined orbit fails;
- retrograde orbit fails;
- period mismatch fails;
- a correct altitude but non-circular orbit fails.

### 13.4 `weigh-unknown-planet`

Goal: infer the unknown central body's mass from two satellite measurements using the third-law graph.

Required sequence:

1. Display an unknown central body with two or more satellite orbits.
2. Give each satellite an orbital radius and measured period; do not display the hidden central mass.
3. Calculate the engine data points using one unknown mass constant.
4. Display `T² = f(r³)` with a clear axis scale/power-of-ten notation.
5. Let the student read or construct the slope using the existing graph-reader interaction pattern where appropriate.
6. Compute `M = 4π²/(G × slope)` in the engine.
7. Accept within ±3% unless current verified requirements demand another tolerance.
8. Explain that the slope is `4π²/(GM)` and therefore encodes the central mass.

Design notes:

- The lesson brief explicitly says two satellites; two data points are enough for a straight-line slope in the idealized no-noise case.
- It may be useful to expose a third point as an optional cross-check, but do not make the first experience cognitively overloaded.
- Use the existing graphing conventions and axis labels from `src/components/inputs/GraphReader.tsx` / the project's exam plot primitives; inspect their current APIs before reusing them.
- Do not import a chart library.
- The hidden mass must exist in the engine/missions layer, not as a UI literal.
- The student should have to use data, not simply copy the mass from telemetry.

Tests:

- initial incomplete state fails;
- correct graph slope/mass passes;
- wrong slope fails;
- answer outside ±3% fails;
- displayed data points match the hidden engine's generated values;
- the hidden central mass is not leaked in visible UI before submission.

### 13.5 `periapsis-double-apoapsis`

Goal: set an ellipse where periapsis speed is approximately twice apoapsis speed.

Requirements:

- trajectory is genuinely elliptic and non-impacting;
- periapsis and apoapsis are derived from orbital elements;
- speed values at the apsides come from the engine;
- condition uses angular-momentum conservation `r_p v_p = r_a v_a`;
- mission checker uses the actual ratio, not only launch speed;
- show both apsis points and optionally compare equal-time swept areas.

Tests:

- initial state fails;
- correct configuration passes;
- circular orbit fails;
- impact orbit fails;
- an incorrect speed ratio fails.

### 13.6 Mission progress and state

- Use existing `completedMissions` persistence.
- Initialize workbench completion indicators from persisted state.
- If mission state changes after completion, retain the historical completion marker but distinguish it from the current run's pass state.
- Switching mission resets the active experiment state to that mission's initial state.
- Mission buttons must remain keyboard and touch accessible.
- Mission status text must not reveal hidden numeric answers.

---

## 14. Run comparison and experiment history

This is a major usability multiplier and a natural extension of the existing ghost-curve concept.

### 14.1 Goal

Let the student save a small number of previous runs and compare how changing one parameter changes the orbital result.

### 14.2 Proposed capability

- `حفظ التجربة` saves the current physics configuration and derived trajectory summary.
- A run receives a clear label such as `التجربة 1` or a short parameter summary.
- Show/hide a saved run's trajectory as a ghost path.
- Show a small comparison table for the selected runs.
- Allow deleting one saved run or clearing all saved runs.
- Keep a small cap, such as 3–5 runs, to avoid visual clutter and memory growth.

### 14.3 What can be compared

- altitude;
- initial speed;
- initial direction;
- satellite mass;
- central body;
- orbit classification;
- eccentricity;
- period where defined;
- periapsis/apoapsis where defined.

### 14.4 Rules

- A saved run stores the input configuration and a stable identifier, not an unbounded list of every RAF frame.
- Regenerate its trajectory from the engine when needed.
- Every saved run's path must use the same current camera transform.
- Legend colours/line patterns must be distinguishable and accessible.
- Current run and saved runs must not be confused.
- Comparison is optional and collapsed by default.
- Keep the first implementation local to the current browser session or device. Do not add a backend.

### 14.5 Learning prompts

Offer optional prompts only when appropriate, for example:

- `ضاعف كتلة القمر فقط: هل تغيّر المدار؟`
- `زد نصف القطر: ماذا حدث للدور؟`
- `قارن السرعتين عند الحضيض والأوج.`

Do not add XP or scoring. The evidence is the graph/path/measurement, not a reward counter.

---

## 15. Layout and visual design specification

### 15.1 Preserve the visual language

Keep the existing deep-space environment:

- dark navy/black stage;
- restrained blue/cyan orbital accent;
- subtle star field;
- clear Earth/body silhouette;
- clean trajectory line;
- readable telemetry;
- minimal glow used to communicate important objects, not as decoration everywhere.

Do not turn the screen into a generic SaaS dashboard. It is a scientific workbench for students.

### 15.2 Desktop layout

At desktop widths:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Header: عالمي | selected mission / Free exploration | back to path         │
├───────────────────────────────────────────────────────┬────────────────────┤
│                                                       │ Experiment          │
│                                                       │ Launch controls     │
│                                                       │                     │
│                  ORBIT VIEWPORT                       │ Telemetry           │
│                                                       │                     │
│                                                       │ Layers / diagnostics│
│                                                       │                     │
├───────────────────────────────────────────────────────┴────────────────────┤
│ Timeline + playback + step controls                                         │
└────────────────────────────────────────────────────────────────────────────┘
```

Guidelines:

- Keep the viewport visually dominant.
- Use a side panel for controls on sufficiently wide screens, but don't make it so narrow that sliders and values are hard to use.
- Timeline should span the full usable width beneath the viewport/side-panel composition.
- Keep mission instructions visible without covering the actual simulation.
- Avoid unnecessary nested cards. Use clear group headings and spacing.

### 15.3 Mobile layout

At phone widths:

```text
┌──────────────────────────────────────┐
│ Header / mission switcher             │
├──────────────────────────────────────┤
│ Mission goal / short instruction      │
├──────────────────────────────────────┤
│                                      │
│          ORBIT VIEWPORT              │
│                                      │
├──────────────────────────────────────┤
│ Zoom / fit controls                   │
├──────────────────────────────────────┤
│ Timeline + play / pause / step        │
├──────────────────────────────────────┤
│ Launch controls (expandable)          │
├──────────────────────────────────────┤
│ Telemetry and visual layers           │
└──────────────────────────────────────┘
```

Guidelines:

- Keep the visualization large enough to see the body, satellite, trajectory, and active vector.
- Do not cram every advanced control into one row.
- Put launch settings and advanced layers inside accessible disclosure panels.
- The primary action must be easy to reach.
- Avoid double scrollbars. Respect the current `100dvh` workbench shell unless a focused, deliberate content area needs internal scrolling.
- Do not let mobile controls shrink tap targets below a comfortable size.
- Ensure 360 × 640 works, not just 390 × 844.

### 15.4 Typography and copy

- Use the repository's Arabic font setup and existing type scale.
- Minimum text size follows `AGENTS.md` and the redesign brief; do not solve density by making text tiny.
- Use Modern Standard Arabic and the chapter glossary.
- Use concise, conclusion-first explanations.
- Use the project's Western digits and decimal comma formatting.
- Keep math in LTR isolated containers.
- Do not expose internal names (`OrbitState`, `periapsis-double-apoapsis`, mission IDs, `RK4`) as student-facing labels.

### 15.5 Control grouping

Suggested UI groups:

1. **المشهد:** zoom, pan, fit, reset view.
2. **إعداد الإطلاق:** body, altitude, speed, direction, satellite mass.
3. **الزمن:** play, pause, step, timeline, speed multiplier.
4. **ما يظهر:** orbit path, trail, equal-time dots, vectors, labels.
5. **القياسات:** telemetry and orbital elements.
6. **التجارب:** mission selector and saved runs.

Not every group must be expanded by default.

---

## 16. State model, reset semantics, and persistence

### 16.1 Physics snapshot

Extend `OrbitLabSnapshot` only when required, and preserve backward compatibility with current mission initial states.

Potential fields:

```ts
interface OrbitLabSnapshot {
  bodyId: BodyId
  altitudeKm: number
  launchSpeedKms: number
  satMassKg: number
  prograde: boolean
  latitudeDeg: number
  launchDirectionDeg?: number
  inclinationDeg?: number
  launched: boolean
  planetMassGuessKg?: number
}
```

Avoid retaining both `latitudeDeg` and `inclinationDeg` if they represent the same concept. Make the domain model explicit: orbital inclination is a property of the orbit plane; latitude is the sub-satellite point or ground location. They are not interchangeable.

It may be better to migrate the snapshot into explicit launch state fields and keep legacy fields for compatibility. Document the migration.

### 16.2 Reset matrix

Write and test a reset matrix before implementation:

| Action | Physics config | Current trajectory/time | Camera | Prediction | Saved comparisons |
|---|---|---|---|---|---|
| Play / pause | keep | keep/change run state | keep | keep | keep |
| Timeline seek | keep | change current time | keep | keep | keep |
| Zoom / pan | keep | keep | change | keep | keep |
| Change altitude | change | reset to t=0 and recompute | keep or offer fit | invalidate | keep old saved runs |
| Change speed/direction | change | reset to t=0 and recompute | keep or offer fit | invalidate | keep old saved runs |
| Change satellite mass | change force readout; ideal path unchanged | recompute telemetry | keep | invalidate only if prediction depends on mass (it should not for trajectory class) | keep |
| Change central body | change | reset and recompute | fit or prompt | invalidate | keep old saved runs with own body IDs |
| Change mission | load mission initial state | reset | mission-appropriate fit | clear | keep |
| Reset experiment | restore current mission/free-lab defaults | reset to t=0 | keep camera or offer fit | clear | keep |
| Reset camera | keep | keep | reset | keep | keep |
| Clear comparisons | keep | keep | keep | keep | clear |

The agent may refine this matrix, but the final behaviour must be coherent and tested.

### 16.3 Avoid stale data

A trajectory result must carry a configuration identity/version. If the physics inputs change, every dependent display must update or be clearly marked stale.

Do not let the following disagree:

- launch slider values;
- dashed preview path;
- satellite starting point;
- telemetry;
- orbit classification;
- mission snapshot;
- mission checker;
- prediction result.

### 16.4 Persistent progress

- Use the existing `useLessonProgress()` and `lessonProgressStore`.
- Do not create another unrelated localStorage key for mission completion.
- Preserve legacy records through `safeDecodeLessons()`.
- Completed missions remain completed after reload.
- Active camera state and current run do not need cross-device persistence.
- Saved comparisons may remain session-local initially; if persisted, store only bounded configurations and use versioned decoding.

---

## 17. Accessibility and input behaviour

### 17.1 Keyboard

All controls must be reachable and operable by keyboard.

Recommended shortcuts when the viewport itself has focus:

- `Space`: play/pause;
- `R`: reset experiment;
- `+` / `=`: zoom in;
- `-`: zoom out;
- arrow keys: move camera when in pan mode or adjust a focused slider according to native slider behaviour;
- `Shift + Arrow`: larger camera move or slider step where clearly communicated;
- `Home`: reset camera or timeline start depending on focused control;
- `End`: timeline end when timeline has focus.

Avoid global shortcuts when focus is inside an input, textarea, select, button, or editable content. Do not steal Space/Arrow keys from native controls.

### 17.2 ARIA and focus

- All icon-only buttons need an Arabic accessible name.
- Sliders expose min, max, current value, unit in the accessible label/value text, and keyboard operation.
- The launch velocity handle must remain keyboard-operable if it is rendered as an SVG slider.
- Camera mode must be announced as a mode, not only shown by cursor shape.
- Mission completion and prediction feedback should use a restrained live region (`aria-live="polite"`) without announcing every telemetry tick.
- The canvas is decorative/visual history and must not be the only source of meaning.
- Provide text/telemetry alternatives for important physics information.
- Preserve visible focus rings on the dark stage and panel controls.

### 17.3 Touch

- Support pinch zoom without interfering with one-finger launch-vector drag.
- Use pointer capture carefully and handle `pointercancel`.
- Keep touch targets comfortably large.
- Do not require hover for help text or controls.
- Avoid gestures that depend on tiny hit areas.

### 17.4 Colour and visual encoding

- Do not rely only on colour to distinguish vectors or trajectory categories.
- Use labels, line patterns, icons, or shape differences as well.
- Maintain contrast against the dark background.
- Test all outcome badges and vector colours in both site themes (the stage itself remains dark).

---

## 18. Performance and rendering constraints

### 18.1 Frame budget

Target 60 fps on a mid-range Android phone for the default scene and a reasonable number of overlays.

- Keep the default scene lightweight.
- Avoid React rerendering the entire scene every frame.
- Use refs/direct SVG updates for high-frequency position changes where already established.
- Update React telemetry at a lower cadence (for example 5–10 Hz) unless exact display needs more.
- Keep Canvas DPR capped appropriately (existing code caps at 2; preserve unless profiling says otherwise).
- Do not allocate arrays/objects unnecessarily inside the RAF hot path.
- Avoid querying SVG DOM subtrees every frame if refs can be retained.
- Keep star count and historical trail bounded.

### 18.2 Visibility and lifecycle

- One RAF loop per visible scene.
- Pause rendering when the scene is outside the viewport.
- Pause rendering when the document is hidden.
- Clean up RAF, observers, pointer listeners, media-query listeners, and event handlers on unmount.
- No duplicate loop when React props or state change.

### 18.3 Responsive rendering

- Maintain the aspect-locked logical viewport.
- Ensure Canvas and SVG dimensions match across resize, DPR, and camera transform.
- Use `ResizeObserver` only where needed, and clean up.
- Do not use a layout approach that causes the workbench to overflow at 360 × 640.

### 18.4 Performance verification

Use the existing browser testing skill and DevTools/browser tooling to inspect:

- frame stability during playback;
- pointer interaction responsiveness;
- resize cost;
- telemetry update cost;
- memory growth after several reset/launch cycles;
- behaviour after tab backgrounding and returning.

If a regression is found, measure and fix it; do not add speculative optimization complexity.

---

## 19. Testing strategy

Testing must prove physics, interaction, accessibility, and visual correctness. A successful build alone is not evidence that the lab is correct.

### 19.1 Unit tests — physics engine

Extend `tests/unit/orbits.test.ts` or create focused tests where justified.

Required coverage:

**Existing circular model**

- circular speed formula;
- escape speed formula;
- period formula;
- Kepler constant and `T²/r³`;
- force and acceleration scaling;
- existing `docs/verification.md` golden values.

**General state solver**

- tangential initial state matches existing `fromLaunch()` behaviour;
- circular orbit has near-zero eccentricity;
- lower tangential speed leads to a bound ellipse or impact where appropriate;
- higher tangential speed leads to ellipse/escape according to energy and periapsis;
- radial component changes orbital elements and position;
- prograde and retrograde have opposite signed angular momentum/direction;
- invalid initial states are rejected or produce a typed invalid result;
- nearly radial states do not produce NaN/Infinity silently;
- near-parabolic cases use a stable threshold.

**Conservation properties**

- specific orbital energy remains constant for a two-body orbit within numerical tolerance;
- specific angular momentum remains constant within tolerance;
- circular/elliptic analytic state matches numerical integration at selected times;
- `r_p v_p = r_a v_a`;
- equal areas swept in equal times;
- mass changes force but not acceleration/path for identical initial position/velocity.

**Body tests**

- each body produces finite circular speed/period/escape speed for a valid radius;
- body radius and altitude conversion is correct;
- rotation-dependent tests are skipped/guarded when `rotationPeriodS` is zero.

**Ground-track tests**

- prograde equatorial orbit with sidereal period is stationary in Earth-fixed frame;
- period mismatch produces a non-zero drift;
- retrograde direction produces opposite drift;
- non-zero inclination produces latitude variation;
- coordinate conversion is deterministic and finite.

**Camera math tests**

- world-to-screen and screen-to-world round-trip;
- zoom around pointer preserves the point under the pointer;
- fit bounds contain all relevant scene bounds;
- clamp works at min/max zoom;
- panning/zooming does not modify physics input.

**Mission tests**

- every mission fails at its initial state;
- every mission passes for a verified valid state;
- each mission fails for relevant near-miss cases;
- `weigh-unknown-planet` checks actual slope-to-mass output.

### 19.2 Component/integration tests

Where the existing test stack supports component tests, verify:

- controls update the correct state domain;
- camera actions do not trigger mission snapshot updates;
- changing physics parameters invalidates prediction and recomputes the preview;
- body selection resets trajectory and telemetry;
- mass changes force but not path;
- prediction comparison appears after launch/result;
- timeline seeks to expected engine time;
- visibility/layer toggles affect only intended overlays;
- completed mission indicators restore from persisted state.

Avoid brittle tests that assert an internal callback call order. Assert observable results.

### 19.3 Playwright E2E tests

Extend or add focused specs. The existing `tests/e2e/satellites-stage-2.spec.ts` and stage 3/4 tests must continue to pass.

Required E2E scenarios:

1. Free lab loads at all required viewport sizes without page overflow.
2. Launch speed and altitude controls update the visible labels and preview classification.
3. The student can make a prediction, launch, and see prediction-vs-result feedback.
4. Camera zoom buttons change camera scale but not physics telemetry.
5. Wheel zoom anchors near the pointer.
6. Pan moves the scene and does not change launch speed.
7. Touch pinch zoom works without accidental launch-vector updates.
8. Timeline can seek while paused and updates satellite position/telemetry.
9. Step controls move simulation time in the expected direction.
10. Vector layer toggles show/hide the corresponding vector and labels.
11. Satellite mass changes force telemetry but not orbital acceleration/path for a fixed launch state.
12. Central-body switch changes body visual, reference values, and trajectory.
13. Geostationary mission slider reaches the correct altitude and the valid configuration passes.
14. Inclination, retrograde, and period mismatch each visibly break geostationary ground stability.
15. Unknown-body mission exposes graph data and checks the slope-derived mass.
16. Elliptical mission displays periapsis and apoapsis and the measured speed ratio.
17. Mission completion survives reload.
18. Reduced-motion mode provides a usable static/step-through experience.
19. Keyboard-only operation reaches all important controls.
20. No forbidden internal codes appear in student-visible copy.

### 19.4 Responsive viewport matrix

Run at the project's established viewport set:

- `360 × 640`
- `390 × 844`
- `768 × 1024`
- `1366 × 650`
- `1920 × 920`

At minimum verify:

- no document-level overflow or unwanted page scroll;
- body/trajectory fit or intentional clipping state is communicated;
- telemetry labels do not overlap the orbit;
- slider and button targets remain usable;
- timeline is not crushed;
- side panel collapses appropriately;
- all essential mobile controls remain reachable.

### 19.5 Visual review

Capture screenshots for:

- default free lab before launch;
- circular orbit running;
- elliptical orbit at periapsis;
- elliptical orbit at apoapsis;
- escape trajectory;
- impact trajectory;
- zoomed view;
- panned view;
- vector overlays enabled;
- telemetry expanded;
- geostationary inertial view;
- geostationary Earth-fixed ground track;
- unknown-planet graph;
- mobile default and mobile expanded controls.

Inspect the screenshots visually. Automated tests cannot detect every text/vector collision, misleading scale cue, or bad visual hierarchy.

### 19.6 Accessibility tests

Run axe or the repository's current accessibility checks on:

- free lab default state;
- expanded settings panel;
- expanded telemetry;
- prediction feedback;
- mission complete state;
- graph/unknown mass experiment.

---

## 20. Agent skills and tooling

### 20.1 Use the skills already in this repository

The repository already contains these relevant skills under `.agents/skills/`. Use them selectively; do not install duplicates.

| Skill | When to use it | What to take from it |
|---|---|---|
| `frontend-design` | Before reshaping the workbench layout or adding controls | Distinctive, subject-grounded design plan; strong visual hierarchy; screenshot-based critique; avoid generic dashboard UI |
| `learning-experience` | When defining prediction, feedback, experiments, and explanatory UI | Read `references/patterns.md`, `references/sharp_edges.md`, and `references/validations.md`; preserve discovery and low cognitive load |
| `math-teacher` | For the Kepler graph, vector explanations, and formula-to-visual connections | Use only relevant math visualization/scaffolding ideas. Do **not** adopt its generic points, streaks, leaderboards, or reward mechanics because the product explicitly rejects them |
| `animate` | For trajectory motion, vector transitions, camera interactions, and reduced-motion handling | Use motion as a response to meaningful user actions, not as constant decoration |
| `mobile-ux-design` | For the mobile control layout, touch/pinch, bottom-sheet/disclosure behaviour | Large tap targets, touch conflict handling, mobile layout and gestures |
| `browser-testing-with-devtools` | During visual/performance audit | Inspect actual browser behaviour, record screenshots, check frame/performance regressions |
| `test-driven-development` | For every confirmed defect and new physics/interaction behaviour | RED → GREEN → REFACTOR; reproduce each bug with a failing test before fixing it |
| `shadcn` | When adding/reusing UI primitives such as sliders, disclosures, sheets, popovers | Inspect project component configuration first; reuse installed Base UI/shadcn components and current RTL conventions |

### 20.2 Required skill workflow

- Read the `learning-experience` references before designing new interaction patterns.
- Read the `frontend-design` skill before changing the large-screen/mobile composition. Produce a short token/layout critique internally or in the implementation notes; do not produce a generic card dashboard.
- Read the `mobile-ux-design` references before implementing pinch/pan controls.
- Read `test-driven-development` before fixing the known defects.
- Read `browser-testing-with-devtools` before the screenshot/performance review.
- Use `shadcn` only to inspect/reuse the current project components; do not run broad component migrations.
- Use `animate` to determine motion timing and reduced-motion alternatives.

### 20.3 Do not install more skills by default

No new skill installation is required for this plan. The relevant local skills are already present.

Do not install a large generic agent pack or an orbital-mechanics skill found through an unverified marketplace simply because the project has reached a complex phase. If the agent discovers that a specific existing skill is missing or broken, report it and continue with the repository's written rules.

A new domain-specific skill is only justified if it is narrowly scoped, has inspectable source and references, does not conflict with this repository's rules, and will be reused across multiple future physics modules. It is not a prerequisite for implementing this work.

### 20.4 Parallel agent use, if supported

Parallel specialists may be used, but file ownership must be explicit. Do not let multiple agents edit the same files concurrently.

Suggested split:

- Physics specialist: audit and extend `src/engine/physics/orbits.ts` plus engine unit tests.
- Interaction specialist: camera math/hook and viewport controls.
- Learning/UX specialist: telemetry, prediction, and mission experience review.
- Integrating agent: owns `OrbitLabScene.tsx`, `OrbitLabWorkbench.tsx`, shared state integration, and final validation.

The integrating agent must review all outputs and own the final architecture. Parallel work must not create competing types or duplicate formulas.

---

## 21. Implementation phases and acceptance gates

The phases below are ordered to reduce risk. Complete all phases unless an actual blocker is discovered. Each phase must be independently verified before the next phase is merged into the working branch.

### Phase 0 — Baseline and reproducible defect tests

**Goal:** establish the exact current repository state and turn every confirmed bug into a failing test.

Tasks:

1. Inspect branch, `HEAD`, and `git status`.
2. Re-read all governing docs and current relevant source files.
3. Run baseline lint, typecheck, tests, build, and orbit E2E specs.
4. Reproduce the geostationary altitude control limitation.
5. Reproduce the non-reactive direction/latitude/mass controls.
6. Reproduce the unknown-mass guess-only flow.
7. Reproduce missing prediction result feedback.
8. Reproduce mission completion state not restoring after reload.
9. Record any issue already fixed at current `HEAD`; do not reintroduce it.

**Acceptance:** baseline and defect reproduction are documented; new tests fail for the defects that still exist; no unrelated working-tree changes are lost.

### Phase 1 — Mission correctness and state repair

**Goal:** make every existing mission physically reachable, visibly meaningful, and persistently represented.

Tasks:

1. Replace the hard-coded narrow altitude range with body/mode-aware input configuration.
2. Add numeric altitude/speed input alongside sliders.
3. Add validation and safe reset semantics.
4. Make prograde/retrograde affect signed motion direction.
5. Make satellite mass update force telemetry and preserve mass-independent acceleration/path.
6. Give the Algiers/geostationary experiment a physically meaningful inclination/equatorial-plane control and Earth-rotation representation, even if the full ground-track view is completed in Phase 5.
7. Restore completed mission UI from `useLessonProgress()`.
8. Add prediction-versus-result feedback and invalidate stale predictions when relevant inputs change.
9. Confirm all existing mission initial and valid states in unit tests.

**Acceptance:** all five missions can be configured using the UI; each mission checker uses physical state; completion survives reload; no visible control is inert; all existing lessons and exam routes remain valid.

### Phase 2 — Camera and viewport navigation

**Goal:** make the scene navigable without altering physics.

Tasks:

1. Introduce pure camera transform functions.
2. Add zoom in/out buttons and reset-camera.
3. Add fit-to-orbit.
4. Add wheel zoom anchored at pointer.
5. Add pan mode and drag-to-pan.
6. Add pinch zoom with pointer tracking.
7. Separate launch-vector drag from viewport pan explicitly.
8. Apply one transform to all world-space SVG/Canvas layers.
9. Keep stars screen-fixed.
10. Verify enlarged satellite icon and labels remain readable.

**Acceptance:** unit tests for camera math pass; E2E tests prove zoom/pan do not change physics; no pointer conflict; fit-to-orbit includes the full relevant path; mobile pinch and desktop wheel/pan work.

### Phase 3 — Scientific vectors and telemetry

**Goal:** turn the viewport into a useful scientific instrument.

Tasks:

1. Add layer controls for orbit path, trail, equal-time markers, and vectors.
2. Add velocity vector.
3. Add gravitational force vector.
4. Add gravitational acceleration vector.
5. Add position vector and radial/tangential components where useful.
6. Add orbital measurements panel.
7. Add orbit diagnostics: eccentricity, period, apsides, energy, angular momentum.
8. Add elliptical periapsis/apoapsis markers.
9. Add force-vs-acceleration explanation for mass independence.
10. Check vector scaling, labels, and contrast at all viewports.

**Acceptance:** each displayed value comes from the engine; vector direction is correct; undefined values are handled; mass experiment visibly demonstrates `F_g` changes but acceleration/path do not; overlays can be independently toggled.

### Phase 4 — Timeline and deterministic playback

**Goal:** let the student inspect any moment in the simulation, not only watch it pass.

Tasks:

1. Refactor playback around deterministic engine time.
2. Add timeline scrubber.
3. Add previous/next time-step buttons.
4. Add physical time readout and sensible units.
5. Add play/pause/reset and playback multipliers.
6. Add engine-derived event markers.
7. Set useful observation horizons for bound, impact, and escape trajectories.
8. Stop RAF on hidden document/offscreen scene.
9. Implement reduced-motion static/step mode.
10. Bound Canvas history and memory.

**Acceptance:** seeking to the same time always returns the same state; step controls work; impact/escape horizons are honest; no hidden/offscreen animation continues; reduced-motion mode is usable.

### Phase 5 — Earth rotation, reference frames, and ground track

**Goal:** make the geostationary experiment a real visual proof of its three conditions.

Tasks:

1. Add inertial and Earth-fixed reference-frame modes.
2. Derive Earth's rotation from the same simulation clock.
3. Define and test the Earth-fixed transformation.
4. Add a ground-track representation.
5. Add orbital-plane inclination with a documented coordinate convention.
6. Make the three geostationary conditions observable independently.
7. Connect the mission checker to the same physical state used by the scene.
8. Correct the Algiers mission interaction and explanatory feedback.

**Acceptance:** valid geostationary setup stays over one ground point; period mismatch drifts; retrograde drifts in the opposite sense; inclination produces latitude motion; Algiers cannot be made geostationary; all results are engine-derived and tested.

### Phase 6 — General initial direction and body selection

**Goal:** extend free exploration without breaking the existing tangential Newton's-cannon lesson.

Tasks:

1. Add generalized initial state to the physics engine.
2. Preserve and test `EllipticOrbit.fromLaunch()` as a compatible convenience API.
3. Add radial/tangential velocity components.
4. Add launch direction angle control and draggable velocity vector.
5. Support non-tangential initial states in the engine.
6. Add body selector for supported `BODIES`.
7. Add body-specific procedural SVG visuals and correct scale labels.
8. Add body-aware altitude/speed ranges and presets.
9. Test central body changes invalidate/recompute all dependent state.

**Acceptance:** non-tangential launch trajectories are physically correct; prograde/retrograde are consistent; body switch recomputes all physics and visuals; existing lessons and exams remain unchanged in behaviour.

### Phase 7 — Unknown-body experiment and trajectory comparison

**Goal:** deliver the full experimental workflow promised by the satellite brief.

Tasks:

1. Implement the unknown central mass experiment with two satellite measurements.
2. Add a `T² = f(r³)` graph using existing graph primitives.
3. Allow slope reading/selection.
4. Derive mass from slope in the engine.
5. Add mission-specific checking and feedback.
6. Add bounded saved runs and ghost trajectory comparison.
7. Add a small comparison table and clear legend.
8. Ensure saved runs are regenerated from engine configs rather than storing huge trajectory arrays.

**Acceptance:** the student can infer the hidden mass from the graph; correct mass passes within tolerance; incorrect slope fails; trajectory comparisons match engine states; no chart library or answer leak is introduced.

### Phase 8 — Final polish, accessibility, and regression pass

**Goal:** make the finished lab production-quality within the project's existing constraints.

Tasks:

1. Run the complete viewport matrix.
2. Inspect all required screenshots manually.
3. Run keyboard-only walkthrough.
4. Run touch-only walkthrough on a real or emulated mobile device.
5. Test reduced motion.
6. Run axe/accessibility checks.
7. Profile the scene during playback and after repeated launches/resets.
8. Check RTL mathematical labels and LTR units.
9. Verify all five missions, all eight orbit lessons, and all 17 orbit exam routes still work.
10. Update walkthrough documentation with actual screenshots and honest verification outputs.
11. Update README/docs only if architecture or product behaviour changed.

**Acceptance:** every required check passes, no unresolved high-severity issue remains, and documentation describes what was actually built.

---

## 22. Detailed file implementation map

This map is a guide, not permission to force changes into the wrong abstractions. Reinspect the current source before editing.

### `src/engine/physics/orbits.ts`

Expected responsibilities:

- circular orbital calculations;
- generalized initial state and orbital elements;
- deterministic state-at-time calculation;
- conic classification;
- force/acceleration diagnostics;
- periapsis/apoapsis values;
- swept-area calculations;
- integration for cases not covered by closed-form bound-orbit state.

Do not import UI code.

### `src/engine/missions/orbits.ts`

Expected responsibilities:

- five stable mission IDs;
- typed mission configuration;
- initial snapshots;
- pure mission checkers;
- mission-specific explanation metadata where appropriate;
- unknown central mass data hidden from the UI layer but testable through the engine/missions code.

Avoid placing React presentation labels and layout state here.

### `src/engine/teach/orbits.ts`

Preserve existing misconception checks and ensure the scene proof uses the now-correct physics state. Do not rewrite the misconception pedagogy unless the new model requires a narrowly targeted update.

### `src/components/labs/OrbitLabScene.tsx`

Expected responsibilities after refactor:

- combine viewport, controls, playback, overlays, and telemetry;
- pass physics configuration to the engine;
- subscribe to playback/camera interaction;
- emit mission snapshot changes only when physics-relevant data changes;
- keep high-frequency animation work efficient.

It should not become a giant component containing all camera math, all graph math, all mission UI, and all body visuals.

### `src/components/labs/OrbitLabWorkbench.tsx`

Expected responsibilities:

- mission selection;
- mission initial state;
- persistent completion indicators;
- mission verification;
- mass experiment answer entry/graph handoff;
- mission success/failure feedback;
- free-exploration mode if introduced.

### `src/components/lesson/OrbitFigures.tsx`

Expected responsibilities:

- lesson figures;
- reusable procedural celestial-body SVG primitives if that is the best existing home.

Do not make lesson figures depend on free-lab UI state. Share only visual primitives/engine-derived inputs.

### `src/stores/progress.ts`

Expected changes should be minimal. Use existing `completedMissions` persistence. Only extend the schema with version-safe decoding if the new feature genuinely needs persisted state.

### `tests/unit/orbits.test.ts`

Add engine tests for state solvers, vectors, conic edge cases, ground-track conversion, telemetry invariants, and mass independence.

### `tests/unit/orbit-lessons-and-missions.test.ts`

Keep checks that all eight lessons use orbit-specific figures and all missions/teach items are wired. Add mission near-miss cases where appropriate.

### `tests/e2e/satellites-stage-2.spec.ts`

Keep route/path and existing 5-viewport checks. Add focused free-lab controls tests or move them to a dedicated `orbit-lab-controls.spec.ts`.

### New suggested E2E specs

```text
tests/e2e/orbit-lab-camera.spec.ts
tests/e2e/orbit-lab-playback.spec.ts
tests/e2e/orbit-lab-vectors.spec.ts
tests/e2e/orbit-lab-geostationary.spec.ts
tests/e2e/orbit-lab-missions.spec.ts
```

Prefer fewer well-structured specs if the existing test suite already groups the same behaviour cleanly.

### `docs/walkthroughs/`

Add one walkthrough for the completed orbit-lab expansion, including:

- what changed;
- important physics/UX decisions;
- deferred items;
- screenshots at mobile and desktop;
- test commands and actual outputs;
- known limitations and assumptions.

Do not write a successful verification statement until the command was actually run and passed.

---

## 23. Implementation details and edge-case checklist

This section is intentionally explicit. These cases are where a polished simulation can still be scientifically misleading.

### 23.1 Altitude versus orbital radius

Always distinguish:

```text
altitude h = height above the body's reference surface
orbital radius r = body radius R + altitude h
```

The equations use `r`, not `h`. The UI may let the student edit `h`, but the engine must receive/use `r`.

### 23.2 Units and input parsing

- Accept decimal comma and decimal point where the project's number parser supports both.
- Reject empty, infinite, NaN, and malformed values.
- Do not accept negative altitude where it would put the satellite inside the body.
- Validate units at the boundary; engine APIs should receive SI numbers.
- Numeric input and slider must remain synchronized.
- Typing an intermediate value should not launch a new run on every keystroke.

### 23.3 Invalid or impossible configurations

Handle with an informative UI state:

- altitude below surface;
- negative mass;
- non-positive mass;
- non-finite velocity;
- velocity beyond configured safe bound;
- radial trajectory into the body;
- body without a rotation period when geostationary controls are selected;
- invalid camera zoom/pan values;
- unbounded trajectory with no finite period;
- integration timeout or solver failure.

Never render `NaN`, `Infinity`, or broken coordinates as if the run were valid.

### 23.4 Near-circular orbits

A student using a slider may not land on the exact circular speed. The interface can explain a near-circle result, but telemetry must show actual eccentricity and the mission tolerance must be explicit/tested.

### 23.5 Ellipses that intersect the body

A negative-energy bound conic is not necessarily a safe satellite orbit. If periapsis is below the body's radius, classify/terminate as impact. Display the path up to collision, not a complete ellipse passing through the body.

### 23.6 Escape trajectories

Do not show a closed orbital period for an unbound orbit. The plotted path is only the observation window. Label it accordingly.

### 23.7 Retrograde motion

Retrograde direction must be represented by signed velocity/angular momentum and must be visually apparent. Do not treat `prograde` as a disconnected mission property.

### 23.8 Inclination versus latitude

Do not use `latitudeDeg` as a synonym for orbital inclination. One is a point on Earth's surface; the other describes the orientation of the orbital plane. Use separate typed fields and clear UI labels.

### 23.9 Central body selection

A change in central body changes `M`, `R`, gravitational field, circular speed, escape speed, period, and body visual. It may also change whether rotation-frame controls are valid.

### 23.10 Camera boundaries

Allow the camera to explore enough of the trajectory without losing the body forever. Provide a reset/fit path. Pan clamping should not prevent examining an escape path or high apoapsis.

### 23.11 Trail reset

Clear the active trail when the physics configuration is reset or changed. Do not clear saved comparison runs. Changing the camera must not clear the trail.

### 23.12 Timeline and trail consistency

When seeking backwards, either redraw/reconstruct the visible trail up to the selected time or display the complete future/past path in a clearly distinct style. Do not show markers from a future time as though the satellite has already visited them if the current mode is a historical trail.

### 23.13 Mission verification timing

Some missions require a launch; others may be based on measurements rather than a launched trajectory. Encode this in the mission specification rather than adding special UI-only conditions.

### 23.14 Prediction scope

Prediction should be based on a configuration fingerprint. It should not be invalidated by zoom, pan, telemetry expansion, or overlay changes.

### 23.15 Body rotation

Use a physical rotation period only if the model defines it. Do not make the Sun or a body with `rotationPeriodS = 0` appear to have an Earth-like geostationary frame.

### 23.16 Numerical precision

Do not round values before they are used in physics. Round only for display. Tests should use relative tolerances appropriate to each calculation.

### 23.17 Formula rendering

All math labels must preserve LTR isolation in RTL contexts. Check expressions at 360 px and 1366 px. Avoid truncating formulas with CSS `truncate` if that hides the information the student needs.

### 23.18 No answer leakage

The unknown central mass must not appear in visible labels, DOM text, hidden accessibility labels, or debug text before submission. The graph's data points are allowed because they are the experimental evidence. Do not leak the answer through a prefilled numeric field or mission explanation.

---

## 24. Acceptance checklist for the completed work

The agent must not declare this task done until every applicable item below is true.

### Product and experience

- [ ] The free lab remains accessible from `/mechanics/`.
- [ ] All existing eight orbit lessons remain accessible and work.
- [ ] All 17 satellite exam routes remain accessible and correct.
- [ ] The scene retains its visual identity and has a clear visual hierarchy.
- [ ] New controls are grouped and progressively disclosed.
- [ ] Every visible control has a real, meaningful effect.
- [ ] Prediction is compared with the engine result.
- [ ] Mission feedback explains what to adjust.
- [ ] Mission completion restores after reload.
- [ ] No new XP/streak/leaderboard/sound mechanics are introduced.

### Physics

- [ ] All orbital calculations come from the engine.
- [ ] Circular and elliptical trajectories remain correct.
- [ ] General direction, if shipped, is handled by a generalized physical initial-state solver.
- [ ] Impact, ellipse, circle, and escape are correctly distinguished.
- [ ] A bound orbit with a body-intersecting periapsis is treated as impact.
- [ ] Force and acceleration are distinct and labelled correctly.
- [ ] Satellite mass affects force but not ideal acceleration/path for fixed initial conditions.
- [ ] Prograde/retrograde changes actual motion direction.
- [ ] Geostationary three-condition logic is physically tested.
- [ ] Ground track is derived from the same simulation clock and orbit state.
- [ ] The unknown-mass graph and slope are engine-derived.
- [ ] `r_p v_p = r_a v_a` and equal-area law remain verified.

### Camera and playback

- [ ] Zoom in/out works.
- [ ] Wheel zoom is pointer-anchored.
- [ ] Pinch zoom works on touch.
- [ ] Pan works without changing the physics.
- [ ] Launch-vector drag cannot be confused with pan.
- [ ] Fit-to-orbit includes the full relevant trajectory.
- [ ] Reset-camera is independent from reset-experiment.
- [ ] Timeline seek is deterministic.
- [ ] Step controls work.
- [ ] Playback speed changes wall-clock advancement only.
- [ ] Document-hidden and offscreen states stop unnecessary animation.
- [ ] Reduced-motion mode provides a static/step-through path.

### Visualization

- [ ] Orbit path, trail, markers and vectors can be toggled.
- [ ] Vectors have correct directions and labels.
- [ ] Vector scaling does not misrepresent magnitudes.
- [ ] Telemetry uses real engine values.
- [ ] Undefined values are labelled as not applicable.
- [ ] Periapsis/apoapsis markers are correct.
- [ ] Scale disclaimers are accurate.
- [ ] The satellite icon's enlarged size is disclosed.

### Mission workflows

- [ ] `circular-800km` is reachable and passes correctly.
- [ ] `double-period` is reachable and passes correctly.
- [ ] `geo-algiers` is physically interactive and demonstrates the impossibility over Algiers.
- [ ] `weigh-unknown-planet` uses actual measurements and a slope-derived mass.
- [ ] `periapsis-double-apoapsis` uses actual apsis speeds and passes correctly.
- [ ] All mission initial states fail and verified target states pass.

### Quality

- [ ] Lint passes.
- [ ] Typecheck passes.
- [ ] Unit tests pass.
- [ ] Build passes.
- [ ] E2E tests pass.
- [ ] Required viewport tests pass.
- [ ] Keyboard-only flow passes.
- [ ] Touch-only flow passes.
- [ ] Accessibility checks pass or have explicitly documented pre-existing exceptions.
- [ ] Performance has been inspected on a representative mobile viewport/device.
- [ ] Screenshots have been visually inspected.
- [ ] `docs/walkthroughs/` reflects actual implementation and test output.

---

## 25. Commands and verification protocol

Use the repository's scripts, not assumed package-manager defaults.

Baseline and final full verification should use the commands currently documented in `AGENTS.md` / `README.md`. At the time this plan was prepared, the expected command family is:

```bash
bun run lint
bun run typecheck
bun run test
bun run build
bun run test:e2e
```

Focused testing while iterating may use:

```bash
bunx playwright test tests/e2e/satellites-stage-2.spec.ts --project=mobile-360
bunx playwright test tests/e2e/satellites-stage-3.spec.ts --project=mobile-360
bunx playwright test tests/e2e/satellites-stage-4.spec.ts --project=mobile-360
```

Add focused new specs as they are created. Before final delivery, run the full suite required by the repository's test policy. If any check is deferred, state exactly which one and why.

Do not write fabricated test output into the walkthrough. Include actual command results and actual screenshot paths.

---

## 26. Documentation updates required

Update the relevant docs only after implementation decisions have stabilized.

### `docs/satellites-brief.md`

Add a section describing the expanded free-lab controls and distinguish committed features from later ideas.

### `docs/PLAN.md`

Update the engine/lab architecture only if it changes. Preserve the no-3D/no-physics-engine decisions unless the owner separately changes the project scope.

### `docs/CHAPTER-mechanics.md`

Update only if the orbit lesson content or physics scope changes. The free-lab expansion should reinforce the chapter rather than duplicate its entire curriculum.

### `AGENTS.md`

Update only if new non-negotiable engineering rules are discovered, such as a formal camera/physics state boundary or a generalized orbit solver contract.

### `docs/walkthroughs/orbit-lab-expansion.md`

Create a complete implementation walkthrough containing:

- phases completed;
- files changed;
- physics decisions and assumptions;
- camera and pointer interaction decisions;
- mission behaviour;
- known limitations;
- manual screenshots;
- commands run and real results;
- deferred work.

---

## 27. Final handoff format

When complete, the implementation agent must return a factual engineering handoff with these headings:

### Built

Summarize actual user-visible controls and mission improvements.

### Physics and architecture

Describe engine changes, state boundaries, conic handling, ground-track method, and any intentional solver limitations.

### Tests run

List exact commands and actual pass/fail counts. Distinguish baseline failures from new failures.

### Screenshots reviewed

List the actual screenshot paths and viewport sizes inspected.

### Performance and accessibility

State what was tested, including reduced motion, keyboard, touch, and mobile frame behaviour.

### Deferred

List anything in this plan that was not implemented, with a concise reason. Do not label an unimplemented feature as complete.

### Open questions

Only list genuine unresolved questions. Do not use this section to ask the owner to approve routine decisions already specified in this plan.

---

# Appendix A — Suggested domain types

The types below are examples to make the desired boundaries concrete. They are not a mandate to copy them verbatim if current project types already express the same concepts.

```ts
export type OrbitClassification =
  | "impact"
  | "circular"
  | "elliptic"
  | "parabolic"
  | "hyperbolic"
  | "radial"
  | "invalid"

export interface Vector2M {
  x: number
  y: number
}

export interface Vector2Mps {
  x: number
  y: number
}

export interface OrbitInitialState {
  positionM: Vector2M
  velocityMps: Vector2Mps
  centralBodyId: BodyId
  satelliteMassKg: number
}

export interface OrbitalElements {
  muM3ps2: number
  specificEnergyJPerKg: number
  specificAngularMomentumM2PerS: number
  eccentricity: number
  eccentricityVector: Vector2M
  semiMajorAxisM: number | null
  periapsisM: number | null
  apoapsisM: number | null
  periodS: number | null
  inclinationRad?: number
  argumentOfPeriapsisRad?: number
}

export interface OrbitDiagnostics {
  radiusM: number
  altitudeM: number
  speedMps: number
  radialSpeedMps: number
  tangentialSpeedMps: number
  gravitationalForceN: number
  gravitationalAccelerationMps2: number
  circularSpeedMps: number
  escapeSpeedMps: number
  specificEnergyJPerKg: number
  specificAngularMomentumM2PerS: number
  eccentricity: number
}

export interface OrbitEvent {
  type: "periapsis" | "apoapsis" | "impact" | "equator-crossing" | "observation-limit"
  timeS: number
  state: OrbitState
}
```

The engine may use scalar fields or existing `OrbitState` conventions. Keep the public API consistent and avoid redundant data that can disagree.

---

# Appendix B — Suggested UI-only types

```ts
export interface OrbitCameraState {
  zoom: number
  panX: number
  panY: number
  mode: "auto-fit" | "manual"
}

export type OrbitPointerMode =
  | "idle"
  | "pan"
  | "launch-vector"
  | "pinch"
  | "timeline-seek"

export interface OrbitLayerVisibility {
  orbitPath: boolean
  historyTrail: boolean
  equalTimeMarkers: boolean
  positionVector: boolean
  velocityVector: boolean
  gravityForceVector: boolean
  gravityAccelerationVector: boolean
  componentVectors: boolean
  apsisMarkers: boolean
  referenceCircle: boolean
}

export interface OrbitSavedRun {
  id: string
  label: string
  config: OrbitLabSnapshot
  createdAt: number
  visible: boolean
}
```

Do not persist `OrbitCameraState` inside mission snapshots or pass it into physics checkers.

---

# Appendix C — Suggested Arabic labels

Use the chapter glossary and established product language. These are candidate labels; verify them against current copy and keep wording consistent.

| Concept | Candidate Arabic UI label |
|---|---|
| Free exploration | الاستكشاف الحر |
| Launch configuration | إعداد الإطلاق |
| Altitude | الارتفاع |
| Orbital radius | نصف قطر المدار |
| Initial speed | السرعة الابتدائية |
| Tangential direction | الاتجاه المماسي |
| Radial component | المركبة الناظمية/الشعاعية, depending on the chapter's established term |
| Prograde | نفس جهة دوران الأرض |
| Retrograde | عكس جهة دوران الأرض |
| Zoom in | تكبير |
| Zoom out | تصغير |
| Pan mode | تحريك المشهد |
| Fit orbit | ملاءمة المدار |
| Reset view | إعادة ضبط العرض |
| Playback | تشغيل المحاكاة |
| Pause | إيقاف مؤقت |
| Step forward | خطوة إلى الأمام |
| Step backward | خطوة إلى الخلف |
| Timeline | الزمن |
| Simulation speed | سرعة العرض |
| Measurements | القياسات |
| Diagnostics | خصائص المدار |
| Velocity vector | شعاع السرعة |
| Gravitational force | قوة جذب الأرض |
| Gravitational acceleration | تسارع الجاذبية |
| Position vector | شعاع الموضع |
| Periapsis | الحضيض |
| Apoapsis | الأوج |
| Ground track | المسار الأرضي |
| Inertial frame | مرجع قصوري |
| Earth-fixed frame | مرجع مرتبط بالأرض |
| Eccentricity | الاختلاف المركزي |
| Specific orbital energy | الطاقة الميكانيكية النوعية |
| Specific angular momentum | العزم الحركي النوعي |
| Save experiment | حفظ التجربة |
| Compare experiments | مقارنة التجارب |
| Prediction result | نتيجة التوقّع |

If a label is not in the project glossary, inspect the course content and add one consistent definition rather than inventing multiple synonyms across the UI.

---

# Appendix D — Explicit visual and physics review questions

Before calling the work complete, the integrating agent should be able to answer all of these from the implementation and tests:

1. If the student zooms in by 2×, can any engine value change? It must not.
2. If the student pans, can the launch vector's physical angle change? It must not.
3. If the student doubles satellite mass, what changes? `F_g` changes; acceleration and path do not for identical initial conditions.
4. If the student switches from prograde to retrograde, what changes? Signed tangential velocity/direction and Earth-fixed ground-track behaviour change.
5. If the student changes altitude from 400 km to geostationary altitude, are `r`, `v_c`, `T`, and `g` recalculated? They must be.
6. If the student selects a different central body, is the old Earth trajectory still displayed? It must not be.
7. If the student pauses at periapsis, does the vector remain tangent and does speed match the engine? It must.
8. If the student seeks backward in time, does the visible historical trail represent the chosen trail semantics? It must.
9. Can a student complete the geostationary mission using visible controls? They must be able to reach the correct values.
10. Can a student complete the unknown-mass mission without being shown the hidden mass? They must.
11. Can a student make the satellite remain above Algiers? No, not in a true geostationary orbit.
12. Does an inclined orbit create latitude motion in the ground track? It must if inclination is exposed.
13. Does an escape trajectory have an honest finite observation horizon and no fake period? It must.
14. Does an ellipse that intersects the central body terminate as impact? It must.
15. Can a keyboard-only student use the main controls? They must.
16. Can a reduced-motion user explore the simulation without continuous animation? They must.
17. Do the existing eight lessons still display the same intended figures and missions? They must.
18. Do all 17 orbit exam exercises continue to use the verified engine values? They must.

---

# Appendix E — Scope priority if schedule or implementation complexity becomes constrained

Do not silently drop features. If the full plan cannot be completed in one pass, preserve the following priority order and report the deferrals honestly.

| Priority | Work | Reason |
|---|---|---|
| P0 | Reachable missions, persistent completion, prediction feedback, inert controls fixed | Correctness and trust |
| P1 | Camera zoom/pan/fit, deterministic timeline, basic scientific vectors and telemetry | Core free-lab usability and educational value |
| P1 | Real geostationary frame/ground-track logic | Existing lesson and mission promise |
| P1 | Actual unknown-mass graph experiment | Existing mission promise |
| P2 | General launch direction and full generalized conic state | Meaningful advanced exploration |
| P2 | Central-body selector and body-specific visuals | Expands exploration safely |
| P2 | Saved run comparison | Strong learning extension, but not required for core correctness |
| P3 | Advanced ground-track projections, richer event markers, extra diagnostic graphs | Valuable polish/extensions after core correctness |

If scope is reduced, do not ship a control with fake behaviour merely to make the checklist look complete. Hide it, disable it with a clear reason, or defer it.

---

## Final instruction to the implementation agent

Build a physically honest, student-centred orbital laboratory inside the existing `physic-bac` application. Treat this document and the repository's governing docs as engineering requirements, not as optional inspiration.

The guiding rule is simple:

> **Every control must change a real input, reveal a real measurement, or help the student inspect a real state. Every displayed physical result must come from the tested engine. Every interaction must make the underlying physics easier to understand.**

Preserve what is already good. Fix what is misleading. Add capability without turning the lab into a cluttered toy or an unrelated 3D project.
