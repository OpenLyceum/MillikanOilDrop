/**
 * ChargePlotNode.ts
 *
 * The size of each charge, and lines at the multiples of the chosen spacing.
 */

import { Multilink } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { StringUtils } from "scenerystack/phetcommon";
import { Path, Text } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import MillikanOilDropColors from "../../MillikanOilDropColors.js";
import { FONTS } from "../../MillikanOilDropConstants.js";
import type { QuantizationModel } from "../model/QuantizationModel.js";
import { CHART_WIDTH, DropPlotNode } from "./DropPlotNode.js";
import { createChargeListProperty, ERROR_BAR_DEVIATIONS } from "./quantizationDescriptions.js";

const HEIGHT = 330;
const RANGE = new Range(0, 14);
/** Closer lines than this get no labels (pixels). */
const MIN_LABEL_SPACING = 13;

/** Lives as long as its screen, so it has no dispose. */
export class ChargePlotNode extends DropPlotNode {
  public constructor(model: QuantizationModel) {
    const strings = StringManager.getInstance().getQuantizationStrings();
    super({ title: strings.chargeTitleStringProperty, height: HEIGHT, range: RANGE, tick: 2, decimalPlaces: 0 });

    const color = MillikanOilDropColors.spacingLineColorProperty;
    const lines = new Path(null, { stroke: color, lineWidth: 1.2 });
    this.lineLayer.addChild(lines);
    Multilink.multilink([model.spacingProperty, strings.multiplePatternStringProperty], (spacing, pattern) => {
      const shape = new Shape();
      const labels: Text[] = [];
      const areLabelsShown = this.viewY(0) - this.viewY(spacing) >= MIN_LABEL_SPACING;
      for (let multiple = 1; multiple * spacing <= RANGE.max; multiple++) {
        const y = this.viewY(multiple * spacing);
        shape.moveTo(0, y).lineTo(CHART_WIDTH, y);
        if (areLabelsShown) {
          const string = StringUtils.fillIn(pattern, { number: multiple });
          labels.push(new Text(string, { font: FONTS.SMALL, fill: color, left: 0, centerY: y }));
        }
      }
      lines.shape = shape;
      for (const label of this.labelLayer.children) {
        label.dispose();
      }
      this.labelLayer.children = labels;
    });
    Multilink.multilink([model.chargesProperty, model.feedbackProperty], (charges, feedback) =>
      this.setPoints(
        charges.map(({ charge, uncertainty }) => ({ value: charge, error: ERROR_BAR_DEVIATIONS * uncertainty })),
        feedback?.kind === "test",
      ),
    );

    // The same numbers for those who cannot see the points.
    this.tagName = "p";
    createChargeListProperty(model).link((text) => {
      this.innerContent = text;
    });
  }
}
