/**
 * TerminalSpeedControlPanel.ts
 *
 * The stopwatch, the radius to try, and what the check says.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { HBox, type Node } from "scenerystack/scenery";
import { MillikanOilDropPanel } from "../../common/MillikanOilDropPanel.js";
import { createNextDropButton } from "../../common/view/createNextDropButton.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import { createHeading, createNumberControl, panelColumn } from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH, RADIUS_RANGE } from "../../MillikanOilDropConstants.js";
import type { TerminalSpeedModel } from "../model/TerminalSpeedModel.js";

const HALF_WIDTH = (CONTROL_PANEL_WIDTH - 24) / 2 - 24;

export class TerminalSpeedControlPanel extends MillikanOilDropPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: TerminalSpeedModel, resultProperty: TReadOnlyProperty<string>) {
    const strings = StringManager.getInstance().getTerminalSpeedStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const { controls, responses } = StringManager.getInstance().getTerminalSpeedA11yStrings();

    const stopwatchButton = createPushButton({
      label: new DerivedProperty(
        [model.timingStartProperty, strings.startStopwatchStringProperty, strings.stopStopwatchStringProperty],
        (start, startLabel, stopLabel) => (start === null ? startLabel : stopLabel),
      ),
      helpText: controls.stopwatchHelpStringProperty,
      maxTextWidth: HALF_WIDTH,
      press: () => {
        model.toggleTiming();
        const timing = model.timingProperty.value;
        if (timing) {
          const stopped = StringUtils.fillIn(responses.stoppedPatternStringProperty, {
            duration: toFixed(timing.duration, 2),
            speed: toFixed(timing.speed, 3),
          });
          return `${stopped} ${resultProperty.value}`;
        }
        return model.timingStartProperty.value === null
          ? responses.nothingTimedStringProperty.value
          : responses.startedStringProperty.value;
      },
    });
    const releaseButton = createPushButton({
      label: strings.releaseAgainStringProperty,
      helpText: controls.releaseHelpStringProperty,
      maxTextWidth: HALF_WIDTH,
      press: () => {
        model.release();
        return responses.releasedStringProperty.value;
      },
    });
    const radiusControl = createNumberControl({
      title: common.radiusStringProperty,
      property: model.radiusProperty,
      range: RADIUS_RANGE,
      delta: 0.01,
      decimalPlaces: 2,
      valuePattern: common.radiusPatternStringProperty,
      helpText: controls.radiusHelpStringProperty,
    });
    const checkButton = createPushButton({
      label: strings.checkRadiusStringProperty,
      helpText: controls.checkHelpStringProperty,
      maxTextWidth: HALF_WIDTH,
      press: () => {
        model.checkRadius();
        return resultProperty.value;
      },
      enabledProperty: new DerivedProperty([model.timingProperty], (timing) => timing !== null),
    });
    const nextDropButton = createNextDropButton(model, HALF_WIDTH);

    const textWidth = CONTROL_PANEL_WIDTH - 24;
    super(
      panelColumn([
        createHeading(strings.timeTheFallStringProperty),
        createStatusText(strings.timeInstructionsStringProperty, textWidth, 52),
        new HBox({ spacing: 8, children: [stopwatchButton, releaseButton] }),
        createHeading(strings.findTheRadiusStringProperty),
        createStatusText(strings.radiusInstructionsStringProperty, textWidth, 52),
        radiusControl,
        new HBox({ spacing: 8, children: [checkButton, nextDropButton] }),
        createVerdictText(
          resultProperty,
          new DerivedProperty([model.verdictProperty], (verdict) => verdict === "balanced"),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [stopwatchButton, releaseButton, radiusControl, checkButton, nextDropButton];
  }
}
