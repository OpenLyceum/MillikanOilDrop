/**
 * QuantizationScreenSummaryContent.ts
 *
 * Screen summary for this screen. It says whether the spacing is right only once the
 * student asks.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { QuantizationModel } from "../model/QuantizationModel.js";

export class QuantizationScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: QuantizationModel, resultProperty: TReadOnlyProperty<string>) {
    const a11y = StringManager.getInstance().getQuantizationA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        count: model.countProperty,
        spacing: new DerivedProperty([model.spacingProperty], (spacing) => toFixed(spacing, 2)),
        result: resultProperty,
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
