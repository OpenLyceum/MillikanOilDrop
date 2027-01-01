# Implementation notes — Millikan Oil Drop

Developer-facing notes for `millikan-oil-drop`. The physics and every configured number are described for educators in
[model.md](model.md).

## Architecture

```
src/
  common/model/    dropPhysics (forces, and the radius and charge that follow), seeded random numbers, the clock
  common/view/     DropScreenView, ChamberNode, ReadoutListNode, time control, buttons and panel controls
  terminal-speed/  TerminalSpeedModel (stopwatch, radius check); force bars
  suspend/         SuspendModel (voltage, motion, charge check); force legend
  quantization/    QuantizationModel, dropMeasurements, spacingFit; two graphs
```

- `dropPhysics` is the only place with equations. The motion, the simulated readings and the analysis all use it.
- Each screen has a `*Descriptions.ts` module for the text that the panel, the spoken responses and the summary share.

## Key design decisions

- **Velocity, not acceleration.** The speed follows from the forces at once, so the motion does not depend on the frame rate.
- **The stopwatch is judged by how far the drop fell,** not by when the button was pressed. Reacting equally late at both lines is fine.
- **Verdicts are withdrawn when their settings change,** so a message never describes something that is no longer on the screen.
- **The check of the spacing uses only the data.** It never compares with the accepted value, which is shown only after the check passes.
- **Without the correction the check never passes,** even when a spacing happens to fit the distorted charges.
- **Testing on a new drop warns about close lines.** When half the spacing is within reach of the error, agreement means nothing.
- **Lifetime.** View nodes live as long as the sim and have no `dispose`. The models define one and are in the leak suite.

## Testing

- `tests/common/model/dropPhysics.test.ts` compares the forces with SI units and recovers radius and charge from a fall and a hover.
- `tests/terminal-speed/model` solves every drop on the grid of the slider with imperfect timing, and covers bad timings and landing.
- `tests/suspend/model` holds every drop with a whole number of volts, and covers each verdict, the plates and the frame rate.
- `tests/quantization/model` checks that e passes and e/2, e/3 and 2e do not for any number of drops, that the errors have the stated
  size, and that the result does not hinge on the seed.
- `tests/memory-leak.test.ts` covers the models.
- Fuzz with a free port: `FUZZ_SEED=n FUZZ_PORT=5299 npm run test:fuzz:quick`.
