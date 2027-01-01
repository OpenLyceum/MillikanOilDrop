/**
 * SuspendScreenView.ts
 *
 * A charged drop between two plates, its measurements, and the charges found so far.
 */

import { DerivedProperty, PatternStringProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenViewOptions } from "scenerystack/sim";
import { electricForceOn, netWeightOf } from "../../common/model/dropPhysics.js";
import { ChamberNode } from "../../common/view/ChamberNode.js";
import { createDepthDescriptionProperty } from "../../common/view/createDepthDescriptionProperty.js";
import { createDropTimeControl } from "../../common/view/createDropTimeControl.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { DropScreenView } from "../../common/view/DropScreenView.js";
import { createValueProperty } from "../../common/view/formatValue.js";
import { ReadoutListNode } from "../../common/view/ReadoutListNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import MillikanOilDropColors from "../../MillikanOilDropColors.js";
import { MIDDLE_COLUMN_WIDTH, PLATE_GAP } from "../../MillikanOilDropConstants.js";
import { CHARGED_DROPS, type SuspendModel } from "../model/SuspendModel.js";
import { ForceLegendNode } from "./ForceLegendNode.js";
import { SuspendControlPanel } from "./SuspendControlPanel.js";
import { SuspendScreenSummaryContent } from "./SuspendScreenSummaryContent.js";
import { createFoundChargeProperty, createMotionProperty, createResultProperty } from "./suspendDescriptions.js";

export type SuspendScreenViewOptions = ScreenViewOptions;

export class SuspendScreenView extends DropScreenView {
  public constructor(model: SuspendModel, providedOptions?: SuspendScreenViewOptions) {
    const strings = StringManager.getInstance().getSuspendStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const colors = MillikanOilDropColors;
    const resultProperty = createResultProperty(model);
    const motionProperty = createMotionProperty(model);
    const depthDescriptionProperty = createDepthDescriptionProperty(model.depthProperty);

    const netWeightProperty = new DerivedProperty([model.dropProperty], ({ radius }) => netWeightOf(radius));
    const electricForceProperty = new DerivedProperty([model.dropProperty, model.voltageProperty], (drop, voltage) =>
      electricForceOn(drop.charge, voltage),
    );
    const createDropName = (numberProperty: TReadOnlyProperty<number>) =>
      new PatternStringProperty(common.dropPatternStringProperty, { number: numberProperty });

    const measurements = new ReadoutListNode(
      createDropName(new DerivedProperty([model.dropIndexProperty], (index) => index + 1)),
      [
        {
          label: common.radiusStringProperty,
          value: createValueProperty(
            common.radiusPatternStringProperty,
            new DerivedProperty([model.dropProperty], ({ radius }) => radius),
            2,
          ),
        },
        {
          label: common.netWeightStringProperty,
          value: createValueProperty(common.forcePatternStringProperty, netWeightProperty, 1),
        },
        {
          label: strings.plateDistanceStringProperty,
          value: createValueProperty(common.lengthPatternStringProperty, new Property(PLATE_GAP), 2),
        },
        { label: common.speedStringProperty, value: motionProperty },
      ],
    );
    const chargesFound = new ReadoutListNode(
      strings.chargesFoundStringProperty,
      CHARGED_DROPS.map((_, i) => ({
        label: createDropName(new Property(i + 1)),
        value: createFoundChargeProperty(model, i),
      })),
    );

    super(
      model,
      {
        chamber: new ChamberNode(model.depthProperty, {
          voltageProperty: model.voltageProperty,
          forces: [
            { color: colors.netWeightColorProperty, valueProperty: netWeightProperty },
            { color: colors.electricForceColorProperty, valueProperty: electricForceProperty },
          ],
          showForcesProperty: model.showForcesProperty,
        }),
        timeControl: createDropTimeControl(model, () => `${depthDescriptionProperty.value} ${motionProperty.value}`),
        middleColumn: [
          measurements,
          chargesFound,
          createStatusText(strings.formulaStringProperty, MIDDLE_COLUMN_WIDTH, 40),
          new ForceLegendNode(
            [
              { name: common.netWeightStringProperty, color: colors.netWeightColorProperty },
              { name: strings.electricForceStringProperty, color: colors.electricForceColorProperty },
            ],
            model.showForcesProperty,
          ),
        ],
        controlPanel: new SuspendControlPanel(model, resultProperty),
      },
      optionize<SuspendScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new SuspendScreenSummaryContent(model, motionProperty, resultProperty) },
        providedOptions,
      ),
    );
  }
}
