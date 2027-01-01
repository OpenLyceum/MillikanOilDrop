# AGENTS.md — Millikan Oil Drop

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).
Physics for educators: [doc/model.md](doc/model.md). Architecture, design decisions and test coverage: [doc/implementation-notes.md](doc/implementation-notes.md).

## Project

Millikan Oil Drop (`millikan-oil-drop`) has three screens: Terminal Speed (time a fall, find the radius), Suspend (hold a charged drop still, find its charge) and Quantization (find the common spacing of many charges).

## Key files

| File | Purpose |
|---|---|
| `src/MillikanOilDropConstants.ts` | Oil, air and chamber; tolerances; ranges; seed |
| `src/common/model/dropPhysics.ts` | Forces on a drop, and the radius and charge that follow from measurements |
| `src/common/view/ChamberNode.ts` | Plates, scale, field arrows, force arrows and the drop |
| `src/common/view/DropScreenView.ts` | Layout shared by the first two screens |
| `src/terminal-speed/model/TerminalSpeedModel.ts` | Stopwatch and the check of the radius |
| `src/suspend/model/SuspendModel.ts` | Voltage, motion, the six drops and the check of the charge |
| `src/quantization/model/dropMeasurements.ts` | Simulated readings with random errors |
| `src/quantization/model/spacingFit.ts` | Whether a spacing fits, and whether a larger one does |

## Units

The model uses µm for radii, mm for lengths, fN for forces, mm/s for speeds and 10⁻¹⁹ C for charges. Depth and velocity are positive downward. The voltage is positive when the top plate is.

## Traps

- **Do not integrate acceleration.** A drop reaches its terminal speed in about 10⁻⁵ s, so Newton's second law with a frame-sized step blows up. The velocity follows from the forces at once.
- **Any spacing can be halved and still fit.** `judgeSpacing` therefore asks for the largest spacing that fits, never the smallest distances.
- **The seed, the errors and the largest charge belong together.** Larger errors, or more than seven elementary charges per drop, let wrong spacings pass. Rerun `QuantizationModel.test.ts` after any change.
- **Motion always includes the correction for small drops.** Only the charges on the Quantization screen can be worked out without it.
- The Simulation preferences tab is empty; `MillikanOilDropPreferencesNode` gives its content 1 × 1 bounds so keyboard focus highlights do not assert.

## Accessibility

- True radii and charges stay out of the screen summaries until the student has found them.
- On Terminal Speed the time control announces when the drop reaches each line. The same delay at both lines cancels, so the fall can be timed by ear.
- On Quantization the charge graph is also a paragraph that lists every charge with its error.

## Compliance carve-outs

None yet.

## Testing

Run the unit and leak tests with `npm test`, and fuzz with a few seeds: `FUZZ_SEED=n FUZZ_PORT=<free port> npm run test:fuzz:quick`.
