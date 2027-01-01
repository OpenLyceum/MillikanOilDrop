/**
 * OffsetPlotNode.ts
 *
 * How far each charge lies from the nearest line, as a fraction of the spacing.
 */

import { Multilink } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import { Line } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import MillikanOilDropColors from "../../MillikanOilDropColors.js";
import type { QuantizationModel } from "../model/QuantizationModel.js";
import { offsetFromLine } from "../model/spacingFit.js";
import { CHART_WIDTH, DropPlotNode } from "./DropPlotNode.js";
import { ERROR_BAR_DEVIATIONS } from "./quantizationDescriptions.js";

const HEIGHT = 120;

/** Lives as long as its screen, so it has no dispose. */
export class OffsetPlotNode extends DropPlotNode {
  public constructor(model: QuantizationModel) {
    const strings = StringManager.getInstance().getQuantizationStrings();
    super({
      title: strings.offsetTitleStringProperty,
      height: HEIGHT,
      range: new Range(-0.75, 0.75),
      tick: 0.25,
      decimalPlaces: 2,
      dropAxisName: strings.dropNumberStringProperty,
    });
    this.lineLayer.addChild(
      new Line(0, this.viewY(0), CHART_WIDTH, this.viewY(0), {
        stroke: MillikanOilDropColors.spacingLineColorProperty,
        lineWidth: 1.2,
      }),
    );
    Multilink.multilink(
      [model.chargesProperty, model.spacingProperty, model.feedbackProperty],
      (charges, spacing, feedback) =>
        this.setPoints(
          charges.map(({ charge, uncertainty }) => ({
            value: offsetFromLine(charge, spacing) / spacing,
            error: (ERROR_BAR_DEVIATIONS * uncertainty) / spacing,
          })),
          feedback?.kind === "test",
        ),
    );
  }
}
