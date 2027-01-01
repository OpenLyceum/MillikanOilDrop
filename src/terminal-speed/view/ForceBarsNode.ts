/**
 * ForceBarsNode.ts
 *
 * Two bars that compare the weight less buoyancy of a drop of the chosen radius with
 * the drag on it at the measured speed.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { type Color, Line, Node, Rectangle, Text } from "scenerystack/scenery";
import { dragOn, netWeightOf } from "../../common/model/dropPhysics.js";
import { createText } from "../../common/view/createText.js";
import { createValueProperty } from "../../common/view/formatValue.js";
import { StringManager } from "../../i18n/StringManager.js";
import MillikanOilDropColors from "../../MillikanOilDropColors.js";
import { FONTS, MIDDLE_COLUMN_WIDTH } from "../../MillikanOilDropConstants.js";
import type { TerminalSpeedModel } from "../model/TerminalSpeedModel.js";

const TITLE_HEIGHT = 30;
const ROW_HEIGHT = 58;
const BAR_TOP = 21;
const BAR_HEIGHT = 24;
const TICK_COUNT = 5;
const VALUE_WIDTH = 90;
/** The scale grows with the forces, so that small drops can be balanced as finely as large ones (fN). */
const SCALES = [10, 20, 50, 100, 200, 500, 1000] as const;

/** Lives as long as its screen, so it has no dispose. */
export class ForceBarsNode extends Node {
  public constructor(model: TerminalSpeedModel) {
    super();
    const colors = MillikanOilDropColors;
    const strings = StringManager.getInstance().getTerminalSpeedStrings();
    const common = StringManager.getInstance().getCommonStrings();

    const weightProperty = new DerivedProperty([model.radiusProperty], netWeightOf);
    const dragProperty = new DerivedProperty([model.radiusProperty, model.timingProperty], (radius, timing) =>
      timing ? dragOn(radius, timing.speed) : null,
    );
    const scaleProperty = new DerivedProperty(
      [weightProperty, dragProperty],
      (weight, drag): number => SCALES.find((scale) => scale >= Math.max(weight, drag ?? 0)) ?? 1000,
    );

    const title = createText(
      new DerivedProperty([strings.forcesPatternStringProperty, model.radiusProperty], (pattern, radius) =>
        StringUtils.fillIn(pattern, { radius: toFixed(radius, 2) }),
      ),
      MIDDLE_COLUMN_WIDTH,
      { font: FONTS.TITLE, top: 0 },
    );
    const createBar = (
      name: TReadOnlyProperty<string>,
      forceProperty: TReadOnlyProperty<number | null>,
      color: TReadOnlyProperty<Color>,
      top: number,
    ) => {
      const bar = new Rectangle(0, BAR_TOP, 0, BAR_HEIGHT, { fill: color });
      new DerivedProperty(
        [forceProperty, scaleProperty],
        (force, scale) => (Math.min(force ?? 0, scale) * MIDDLE_COLUMN_WIDTH) / scale,
      ).link((width) => {
        bar.rectWidth = width;
      });
      const value = createText(createValueProperty(common.forcePatternStringProperty, forceProperty, 1), VALUE_WIDTH, {
        fill: color,
      });
      value.localBoundsProperty.link(() => {
        value.right = MIDDLE_COLUMN_WIDTH;
        value.top = 0;
      });
      return new Node({
        y: top,
        children: [
          new Rectangle(0, BAR_TOP, MIDDLE_COLUMN_WIDTH, BAR_HEIGHT, { fill: colors.chamberColorProperty }),
          bar,
          createText(name, MIDDLE_COLUMN_WIDTH - VALUE_WIDTH - 10, { fill: color, top: 0 }),
          value,
        ],
      });
    };

    const axisTop = TITLE_HEIGHT + 2 * ROW_HEIGHT - 8;
    const ticks = Array.from({ length: TICK_COUNT + 1 }, (_, i) => {
      const x = (i * MIDDLE_COLUMN_WIDTH) / TICK_COUNT;
      const label = new Text("", { font: FONTS.SMALL, fill: colors.textColorProperty });
      scaleProperty.link((scale) => {
        label.string = toFixed((i * scale) / TICK_COUNT, 0);
        label.centerX = x;
        label.top = axisTop + 7;
      });
      return new Node({
        children: [new Line(x, axisTop, x, axisTop + 5, { stroke: colors.axisColorProperty }), label],
      });
    });

    this.children = [
      title,
      createBar(common.netWeightStringProperty, weightProperty, colors.netWeightColorProperty, TITLE_HEIGHT),
      createBar(strings.dragStringProperty, dragProperty, colors.dragColorProperty, TITLE_HEIGHT + ROW_HEIGHT),
      new Line(0, axisTop, MIDDLE_COLUMN_WIDTH, axisTop, { stroke: colors.axisColorProperty }),
      ...ticks,
    ];
  }
}
