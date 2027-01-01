/**
 * TerminalSpeedScreenSummaryContent.ts
 *
 * Screen summary for this screen. It never gives the true radius.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { createDepthDescriptionProperty } from "../../common/view/createDepthDescriptionProperty.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TerminalSpeedModel } from "../model/TerminalSpeedModel.js";
import { createTimingDescriptionProperty } from "./terminalSpeedDescriptions.js";

export class TerminalSpeedScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: TerminalSpeedModel, resultProperty: TReadOnlyProperty<string>) {
    const a11y = StringManager.getInstance().getTerminalSpeedA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        number: new DerivedProperty([model.dropIndexProperty], (index) => index + 1),
        depth: createDepthDescriptionProperty(model.depthProperty),
        timing: createTimingDescriptionProperty(model),
        radius: new DerivedProperty([model.radiusProperty], (radius) => toFixed(radius, 2)),
        result: resultProperty,
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
