/**
 * QuantizationControlPanel.ts
 *
 * Buttons to measure drops, the spacing of the lines, and what the check or test showed.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import type { Node } from "scenerystack/scenery";
import { MillikanOilDropPanel } from "../../common/MillikanOilDropPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import { createCheckbox, createNumberControl, panelColumn } from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH, SPACING_RANGE, SPACING_STEP } from "../../MillikanOilDropConstants.js";
import type { QuantizationModel } from "../model/QuantizationModel.js";
import { listCharges } from "./quantizationDescriptions.js";

const TEXT_WIDTH = CONTROL_PANEL_WIDTH - 24;
const BUTTON_TEXT_WIDTH = TEXT_WIDTH - 24;

export class QuantizationControlPanel extends MillikanOilDropPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: QuantizationModel, resultProperty: TReadOnlyProperty<string>) {
    const strings = StringManager.getInstance().getQuantizationStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const { controls, responses } = StringManager.getInstance().getQuantizationA11yStrings();

    const measureButton = createPushButton({
      label: strings.measureDropsStringProperty,
      helpText: controls.measureHelpStringProperty,
      maxTextWidth: BUTTON_TEXT_WIDTH,
      press: () => {
        const added = model.measureBatch();
        return StringUtils.fillIn(responses.measuredPatternStringProperty, {
          charges: listCharges(model.chargesProperty.value.slice(-added)),
          count: model.countProperty.value,
        });
      },
      enabledProperty: model.canMeasureProperty,
    });
    const correctionCheckbox = createCheckbox(
      model.isCorrectedProperty,
      strings.correctionStringProperty,
      controls.correctionHelpStringProperty,
    );
    const spacingControl = createNumberControl({
      title: strings.spacingStringProperty,
      property: model.spacingProperty,
      range: SPACING_RANGE,
      delta: SPACING_STEP,
      decimalPlaces: 2,
      valuePattern: common.chargePatternStringProperty,
      helpText: controls.spacingHelpStringProperty,
    });
    const checkButton = createPushButton({
      label: strings.checkSpacingStringProperty,
      helpText: controls.checkHelpStringProperty,
      maxTextWidth: BUTTON_TEXT_WIDTH,
      press: () => {
        model.checkSpacing();
        return resultProperty.value;
      },
      enabledProperty: model.canCheckProperty,
    });
    const testButton = createPushButton({
      label: strings.testNewDropStringProperty,
      helpText: controls.testHelpStringProperty,
      maxTextWidth: BUTTON_TEXT_WIDTH,
      press: () => {
        model.testOnNewDrop();
        return resultProperty.value;
      },
      enabledProperty: model.canTestProperty,
    });

    super(
      panelColumn([
        createStatusText(strings.instructionsStringProperty, TEXT_WIDTH, 80),
        measureButton,
        correctionCheckbox,
        spacingControl,
        checkButton,
        testButton,
        createVerdictText(
          resultProperty,
          new DerivedProperty([model.feedbackProperty], (feedback) =>
            feedback?.kind === "test" ? feedback.agrees && feedback.isMeaningful : feedback?.fit === "fits",
          ),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [measureButton, correctionCheckbox, spacingControl, checkButton, testButton];
  }
}
