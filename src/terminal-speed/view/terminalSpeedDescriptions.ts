/**
 * terminalSpeedDescriptions.ts
 *
 * Localized feedback and state, shared by the panel, the spoken responses and the
 * screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { dragOn, netWeightOf } from "../../common/model/dropPhysics.js";
import { StringManager } from "../../i18n/StringManager.js";
import { TIMED_DISTANCE } from "../../MillikanOilDropConstants.js";
import type { TerminalSpeedModel } from "../model/TerminalSpeedModel.js";

/** A word about a bad timing at once, and about the radius once the student asks. Otherwise empty. */
export function createResultProperty(model: TerminalSpeedModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getTerminalSpeedStrings();
  return new DerivedProperty(
    [
      model.timingProperty,
      model.verdictProperty,
      model.radiusProperty,
      strings.badTimingPatternStringProperty,
      strings.weightWinsStringProperty,
      strings.dragWinsStringProperty,
      strings.balancedPatternStringProperty,
    ],
    (timing, verdict, radius, badTiming, weightWins, dragWins, balanced) => {
      if (!timing) {
        return "";
      }
      if (!timing.isGood) {
        return StringUtils.fillIn(badTiming, {
          distance: toFixed(timing.fallenDistance, 2),
          lines: toFixed(TIMED_DISTANCE, 2),
        });
      }
      if (verdict === "balanced") {
        return StringUtils.fillIn(balanced, { speed: toFixed(timing.speed, 3), radius: toFixed(radius, 2) });
      }
      return verdict === "weightWins" ? weightWins : verdict === "dragWins" ? dragWins : "";
    },
  );
}

/** What the stopwatch and the two bars show. */
export function createTimingDescriptionProperty(model: TerminalSpeedModel): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getTerminalSpeedA11yStrings();
  return new DerivedProperty(
    [
      model.timingStartProperty,
      model.timingProperty,
      model.radiusProperty,
      a11y.notTimedStringProperty,
      a11y.timingStringProperty,
      a11y.timedPatternStringProperty,
    ],
    (start, timing, radius, notTimed, isTiming, timed) => {
      if (timing) {
        return StringUtils.fillIn(timed, {
          duration: toFixed(timing.duration, 2),
          speed: toFixed(timing.speed, 3),
          weight: toFixed(netWeightOf(radius), 1),
          drag: toFixed(dragOn(radius, timing.speed), 1),
        });
      }
      return start === null ? notTimed : isTiming;
    },
  );
}
