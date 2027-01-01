/**
 * suspendDescriptions.ts
 *
 * Localized feedback, motion and charges, shared by the panel, the readouts, the spoken
 * responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { formatValue, NOT_YET } from "../../common/view/formatValue.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CHARGED_DROPS, type SuspendModel } from "../model/SuspendModel.js";

/** The charge that the student found for a drop, or a dash. */
export function createFoundChargeProperty(model: SuspendModel, dropIndex: number): TReadOnlyProperty<string> {
  const { chargePatternStringProperty } = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty([model.resultsProperty, chargePatternStringProperty], (results, pattern) => {
    const result = results.find((candidate) => candidate.dropIndex === dropIndex);
    return result
      ? StringUtils.fillIn(pattern, {
          value: `${result.sign === "positive" ? "+" : "\u2212"}${toFixed(result.size, 1)}`,
        })
      : NOT_YET;
  });
}

/** What the check says, or an empty string before the student asks. */
export function createResultProperty(model: SuspendModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getSuspendStrings();
  const foundCharges = CHARGED_DROPS.map((_, i) => createFoundChargeProperty(model, i));
  return DerivedProperty.deriveAny(
    [
      model.verdictProperty,
      model.dropIndexProperty,
      ...foundCharges,
      strings.noVoltageStringProperty,
      strings.fallingStringProperty,
      strings.risingStringProperty,
      strings.wrongSignStringProperty,
      strings.correctPatternStringProperty,
    ],
    () => {
      switch (model.verdictProperty.value) {
        case null:
          return "";
        case "correct":
          return StringUtils.fillIn(strings.correctPatternStringProperty, {
            charge: foundCharges[model.dropIndexProperty.value]?.value ?? "",
          });
        default:
          return strings[`${model.verdictProperty.value}StringProperty`].value;
      }
    },
  );
}

/** Speeds below this are shown as zero, so they get no direction (mm/s). */
const SMALLEST_SHOWN_SPEED = 0.0005;

/** How fast the drop moves and which way, or that a plate holds it. */
export function createMotionProperty(model: SuspendModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getSuspendStrings();
  const common = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty(
    [
      model.velocityProperty,
      model.isAtPlateProperty,
      strings.downPatternStringProperty,
      strings.upPatternStringProperty,
      common.speedPatternStringProperty,
      strings.atPlateStringProperty,
    ],
    (velocity, isAtPlate, down, up, still, atPlate) => {
      if (isAtPlate) {
        return atPlate;
      }
      const speed = Math.abs(velocity);
      return formatValue(speed < SMALLEST_SHOWN_SPEED ? still : velocity > 0 ? down : up, speed, 3);
    },
  );
}
