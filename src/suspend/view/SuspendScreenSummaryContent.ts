/**
 * SuspendScreenSummaryContent.ts
 *
 * Screen summary for this screen. It gives the charge only once the student has found it.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { createDepthDescriptionProperty } from "../../common/view/createDepthDescriptionProperty.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { SuspendModel } from "../model/SuspendModel.js";

export class SuspendScreenSummaryContent extends ScreenSummaryContent {
  public constructor(
    model: SuspendModel,
    motionProperty: TReadOnlyProperty<string>,
    resultProperty: TReadOnlyProperty<string>,
  ) {
    const a11y = StringManager.getInstance().getSuspendA11yStrings();
    const strings = StringManager.getInstance().getSuspendStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        number: new DerivedProperty([model.dropIndexProperty], (index) => index + 1),
        radius: new DerivedProperty([model.dropProperty], ({ radius }) => toFixed(radius, 2)),
        voltage: new DerivedProperty([model.voltageSizeProperty], (voltage) => toFixed(voltage, 0)),
        topPlate: new DerivedProperty(
          [model.topPlateProperty, strings.positiveStringProperty, strings.negativeStringProperty],
          (sign, positive, negative) => (sign === "positive" ? positive : negative),
        ),
        depth: createDepthDescriptionProperty(model.depthProperty),
        speed: motionProperty,
        result: resultProperty,
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
