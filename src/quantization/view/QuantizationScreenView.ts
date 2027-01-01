/**
 * QuantizationScreenView.ts
 *
 * The charges of many drops against the multiples of a spacing that the student sets.
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { SCREEN_VIEW_MARGIN } from "../../MillikanOilDropConstants.js";
import type { QuantizationModel } from "../model/QuantizationModel.js";
import { ChargePlotNode } from "./ChargePlotNode.js";
import { OffsetPlotNode } from "./OffsetPlotNode.js";
import { QuantizationControlPanel } from "./QuantizationControlPanel.js";
import { QuantizationScreenSummaryContent } from "./QuantizationScreenSummaryContent.js";
import { createResultProperty } from "./quantizationDescriptions.js";

export type QuantizationScreenViewOptions = ScreenViewOptions;

const OFFSET_PLOT_TOP = 404;

export class QuantizationScreenView extends ScreenView {
  public constructor(model: QuantizationModel, providedOptions?: QuantizationScreenViewOptions) {
    const resultProperty = createResultProperty(model);
    super(
      optionize<QuantizationScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new QuantizationScreenSummaryContent(model, resultProperty) },
        providedOptions,
      ),
    );
    const a11y = StringManager.getInstance().getCommonA11yStrings();

    const chargePlot = new ChargePlotNode(model);
    chargePlot.translate(SCREEN_VIEW_MARGIN, SCREEN_VIEW_MARGIN);
    const offsetPlot = new OffsetPlotNode(model);
    offsetPlot.translate(SCREEN_VIEW_MARGIN, OFFSET_PLOT_TOP);
    const controlPanel = new QuantizationControlPanel(model, resultProperty);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;
    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      a11y.resetAllHelpStringProperty,
      a11y.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
      },
    );
    for (const node of [createBackground(this.layoutBounds), chargePlot, offsetPlot, controlPanel, resetAllButton]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [chargePlot, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
