# Studio QA — fidelity, hands, path & easing — 15 November 2026

## Changes
- Expanded easing: cubic in/out, quint out, damp (half-life settle) used for travel, turn, typing, fingers, sit and walk weight.
- Hand/finger motion: faster press / slower release, eased keystroke lifts, thumb outward bias, smoother seated and bench hand IK.
- Walk paths rebuilt as centripetal Catmull-Rom curves (desk, hardware, station transfer) with denser mid-points and softened gait bob.
- Room materials: physical wood/plaster with canvas albedo + normal maps, woven rug texture, slightly richer lighting; procedural room still paints first.
- Textured props (lamp, football, coffee table, pillows, printer) load after first paint via `requestIdleCallback` so open stays quick. Heavy plant GLB is not loaded.

## Verification
- `node --check studio.js journey-motion.mjs motion-match.mjs`
- `node --test work/journey-motion.test.mjs work/motion-match.test.mjs` — all tests pass (easing, seating continuity, motion match, station lock).
- Browser: no console errors on `?v=38`; Computer visit reaches walk → sit → type → POV; hands animate on type weight; deferred props appear after idle.

## Load strategy
- Immediate: procedural geometry + canvas maps + character GLB (required for tour).
- Deferred: Poly Haven-scale props and Ender 3 (~few MB total), swapped in place over placeholders.
- Avoided: 6 MB plant asset on critical path.

## Limits
- Still one authored walk clip; sit/type remain procedural IK over that rig.
- “High fidelity” here means richer materials, lighting and prop upgrades without a multi-hundred-MB scene download.
- Automated tests cover timeline math and matching, not every rendered finger pose.

## How to re-check
1. `python3 -m http.server 4175`
2. Open http://localhost:4175/?v=38
3. Choose Computer; watch walk path, sit contact, typing hands.
4. Hard-refresh once; confirm first frame appears before deferred props finish.
