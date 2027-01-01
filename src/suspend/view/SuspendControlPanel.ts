/**
 * SuspendControlPanel.ts
 *
 * The voltage and its direction, the sign of the charge, and what the check says.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { HBox, type Node } from "scenerystack/scenery";
import { MillikanOilDropPanel } from "../../common/MillikanOilDropPanel.js";
import { createNextDropButton } from "../../common/view/createNextDropButton.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import {
  createCheckbox,
  createHeading,
  createNumberControl,
  createRadioGroup,
  panelColumn,
} from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH, VOLTAGE_RANGE } from "../../MillikanOilDropConstants.js";
import type { Sign, SuspendModel } from "../model/SuspendModel.js";

const HALF_WIDTH = (CONTROL_PANEL_WIDTH - 24) / 2 - 24;

export class SuspendControlPanel extends MillikanOilDropPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: SuspendModel, resultProperty: TReadOnlyProperty<string>) {
    const strings = StringManager.getInstance().getSuspendStrings();
    const { controls } = StringManager.getInstance().getSuspendA11yStrings();
    const signs: ReadonlyArray<{ value: Sign; label: TReadOnlyProperty<string> }> = [
      { value: "positive", label: strings.positiveStringProperty },
      { value: "negative", label: strings.negativeStringProperty },
    ];

    const voltageControl = createNumberControl({
      title: strings.voltageStringProperty,
      property: model.voltageSizeProperty,
      range: VOLTAGE_RANGE,
      delta: 1,
      decimalPlaces: 0,
      valuePattern: strings.voltagePatternStringProperty,
      helpText: controls.voltageHelpStringProperty,
    });
    const topPlateGroup = createRadioGroup<Sign>(
      model.topPlateProperty,
      signs,
      strings.topPlateStringProperty,
      controls.topPlateHelpStringProperty,
    );
    const forcesCheckbox = createCheckbox(
      model.showForcesProperty,
      strings.showForcesStringProperty,
      controls.showForcesHelpStringProperty,
    );
    const signGroup = createRadioGroup<Sign>(
      model.signChoiceProperty,
      signs,
      strings.dropChargeStringProperty,
      controls.dropChargeHelpStringProperty,
    );
    const checkButton = createPushButton({
      label: strings.checkStringProperty,
      helpText: controls.checkHelpStringProperty,
      maxTextWidth: HALF_WIDTH,
      press: () => {
        model.check();
        return resultProperty.value;
      },
    });
    const nextDropButton = createNextDropButton(model, HALF_WIDTH);

    super(
      panelColumn([
        createStatusText(strings.instructionsStringProperty, CONTROL_PANEL_WIDTH - 24, 52),
        voltageControl,
        createHeading(strings.topPlateStringProperty),
        topPlateGroup,
        forcesCheckbox,
        createHeading(strings.dropChargeStringProperty),
        signGroup,
        new HBox({ spacing: 8, children: [checkButton, nextDropButton] }),
        createVerdictText(
          resultProperty,
          new DerivedProperty([model.verdictProperty], (verdict) => verdict === "correct"),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [voltageControl, topPlateGroup, forcesCheckbox, signGroup, checkButton, nextDropButton];
  }
}
