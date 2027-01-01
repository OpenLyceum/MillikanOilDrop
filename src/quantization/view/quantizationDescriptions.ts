/**
 * quantizationDescriptions.ts
 *
 * Localized feedback and lists of charges, shared by the panel, the graph, the spoken
 * responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import { ELEMENTARY_CHARGE } from "../../MillikanOilDropConstants.js";
import type { MeasuredCharge } from "../model/dropMeasurements.js";
import type { QuantizationModel } from "../model/QuantizationModel.js";

/** What the last check or test showed, or an empty string. */
export function createResultProperty(model: QuantizationModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getQuantizationStrings();
  return new DerivedProperty(
    [
      model.feedbackProperty,
      strings.missesPatternStringProperty,
      strings.tooSmallStringProperty,
      strings.fitsPatternStringProperty,
      strings.uncorrectedPatternStringProperty,
      strings.agreesPatternStringProperty,
      strings.disagreesPatternStringProperty,
      strings.meaninglessPatternStringProperty,
    ],
    (feedback, misses, tooSmall, fits, uncorrected, agrees, disagrees, meaningless) => {
      if (feedback === null) {
        return "";
      }
      const spacing = toFixed(feedback.spacing, 2);
      if (feedback.kind === "check") {
        return StringUtils.fillIn({ misses, tooSmall, fits, uncorrected }[feedback.fit], {
          misses: feedback.misses,
          count: feedback.count,
          spacing,
          accepted: toFixed(ELEMENTARY_CHARGE, 3),
        });
      }
      const pattern = !feedback.isMeaningful ? meaningless : feedback.agrees ? agrees : disagrees;
      return StringUtils.fillIn(pattern, {
        charge: formatCharge(feedback.drop),
        multiple: feedback.multiple,
        spacing,
        line: toFixed(feedback.multiple * feedback.spacing, 2),
      });
    },
  );
}

/** A charge with the uncertainty that the error bars show. */
function formatCharge({ charge, uncertainty }: MeasuredCharge): string {
  return StringUtils.fillIn(
    StringManager.getInstance().getQuantizationA11yStrings().chargeWithErrorPatternStringProperty,
    { charge: toFixed(charge, 2), uncertainty: toFixed(ERROR_BAR_DEVIATIONS * uncertainty, 2) },
  );
}

/** Half the length of an error bar, in standard deviations. */
export const ERROR_BAR_DEVIATIONS = 2;

export function listCharges(charges: readonly MeasuredCharge[]): string {
  return charges.map(formatCharge).join(", ");
}

/** The graph in words. */
export function createChargeListProperty(model: QuantizationModel): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getQuantizationA11yStrings();
  return new DerivedProperty(
    [
      model.chargesProperty,
      a11y.chargeListPatternStringProperty,
      a11y.noChargesStringProperty,
      a11y.chargeWithErrorPatternStringProperty,
    ],
    (charges, pattern, noCharges) =>
      charges.length > 0 ? StringUtils.fillIn(pattern, { charges: listCharges(charges) }) : noCharges,
  );
}
