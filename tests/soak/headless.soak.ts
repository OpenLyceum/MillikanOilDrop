/**
 * By-hand headless soak: npm run test:soak:headless (never in CI).
 *
 * List the screens exactly as main.ts builds them. The harness in
 * tests/helpers/headlessSoak.ts (template-owned) presses every control, sets every slider,
 * steps, switches screens, flips the color profile and locale, presses Reset All, and
 * fails when listener counts, node counts or retained heap rise after every round.
 *
 * Add `actions` for what only this sim can do (record/clear, add/remove objects) and
 * `exclude` for controls that must not be pressed headless.
 */

import { StringProperty } from "scenerystack/axon";
import { Tandem } from "scenerystack/tandem";
import MillikanOilDropColors from "../../src/MillikanOilDropColors.js";
import { QuantizationScreen } from "../../src/quantization/QuantizationScreen.js";
import { SuspendScreen } from "../../src/suspend/SuspendScreen.js";
import { TerminalSpeedScreen } from "../../src/terminal-speed/TerminalSpeedScreen.js";
import { describeHeadlessSoak } from "../helpers/headlessSoak.js";

describeHeadlessSoak({
  screens: () => [
    new TerminalSpeedScreen({ name: new StringProperty("Terminal Speed"), tandem: Tandem.OPT_OUT }),
    new SuspendScreen({ name: new StringProperty("Suspend"), tandem: Tandem.OPT_OUT }),
    new QuantizationScreen({ name: new StringProperty("Quantization"), tandem: Tandem.OPT_OUT }),
  ],
  tracked: () => ({ MillikanOilDropColors }),
});
