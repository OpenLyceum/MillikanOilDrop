/**
 * DropPlotNode.ts
 *
 * A graph with one point per measured drop, each with an error bar.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { type Range, roundSymmetric, toFixed } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Line, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import { createText } from "../../common/view/createText.js";
import MillikanOilDropColors from "../../MillikanOilDropColors.js";
import { DROP_COUNT, FONTS } from "../../MillikanOilDropConstants.js";

const PLOT_WIDTH = 706;
const LEFT_MARGIN = 34;
const RIGHT_MARGIN = 34;
export const CHART_WIDTH = PLOT_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;
const TITLE_HEIGHT = 23;
const POINT_RADIUS = 4;
const TICK_LABEL_OPTIONS = { font: FONTS.SMALL, fill: MillikanOilDropColors.textColorProperty };

type PlotPoint = {
  readonly value: number;
  /** Half the length of the error bar. */
  readonly error: number;
};

export type DropPlotSpec = {
  readonly title: TReadOnlyProperty<string>;
  readonly height: number;
  readonly range: Range;
  readonly tick: number;
  readonly decimalPlaces: number;
  /** Name of the horizontal axis; without one the axis has no numbers either. */
  readonly dropAxisName?: TReadOnlyProperty<string>;
};

/** Lives as long as its screen, so it has no dispose. */
export class DropPlotNode extends Node {
  /** Lines under the points, in the coordinates of the chart. Clipped to it. */
  protected readonly lineLayer = new Node();
  /** Labels to the right of the chart. */
  protected readonly labelLayer = new Node({ x: CHART_WIDTH + 5 });

  private readonly chartHeight: number;
  private readonly range: Range;
  private readonly points: Path;
  private readonly newPoint: Path;

  public constructor(spec: DropPlotSpec) {
    super();
    const colors = MillikanOilDropColors;
    const { height, range, tick } = spec;
    this.chartHeight = height;
    this.range = range;
    this.points = new Path(null, { fill: colors.oilColorProperty, stroke: colors.oilColorProperty, lineWidth: 1.5 });
    this.newPoint = new Path(null, {
      fill: colors.newDropColorProperty,
      stroke: colors.newDropColorProperty,
      lineWidth: 2.5,
    });

    const axisLabels: Node[] = [];
    const ticks = new Shape();
    const tickCount = roundSymmetric(range.getLength() / tick);
    for (let i = 0; i <= tickCount; i++) {
      const value = range.min + i * tick;
      const y = this.viewY(value);
      ticks.moveTo(-4, y).lineTo(0, y);
      axisLabels.push(
        new Text(toFixed(value, spec.decimalPlaces).replace("-", "\u2212"), {
          ...TICK_LABEL_OPTIONS,
          right: -7,
          centerY: y,
        }),
      );
    }
    if (spec.dropAxisName) {
      for (let number = 5; number <= DROP_COUNT; number += 5) {
        const x = dropX(number - 1);
        ticks.moveTo(x, height).lineTo(x, height + 4);
        axisLabels.push(new Text(`${number}`, { ...TICK_LABEL_OPTIONS, centerX: x, top: height + 5 }));
      }
      const axisName = createText(spec.dropAxisName, 200, { font: FONTS.SMALL });
      axisName.localBoundsProperty.link(() => {
        axisName.centerX = CHART_WIDTH / 2;
        axisName.top = height + 20;
      });
      axisLabels.push(axisName);
    }
    this.children = [
      createText(spec.title, PLOT_WIDTH, { font: FONTS.TITLE, top: 0 }),
      new Node({
        x: LEFT_MARGIN,
        y: TITLE_HEIGHT,
        children: [
          new Rectangle(0, 0, CHART_WIDTH, height, { fill: colors.chamberColorProperty }),
          new Node({
            clipArea: Shape.rect(0, 0, CHART_WIDTH, height),
            children: [this.lineLayer, this.points, this.newPoint],
          }),
          new Line(0, 0, 0, height, { stroke: colors.axisColorProperty }),
          new Path(ticks, { stroke: colors.axisColorProperty }),
          ...axisLabels,
          this.labelLayer,
        ],
      }),
    ];
  }

  protected viewY(value: number): number {
    return ((this.range.max - value) / this.range.getLength()) * this.chartHeight;
  }

  /** @param hasNewPoint - whether the last point is the one under test */
  protected setPoints(points: readonly PlotPoint[], hasNewPoint: boolean): void {
    const oldCount = points.length - (hasNewPoint ? 1 : 0);
    this.points.shape = this.createPointShape(points.slice(0, oldCount), 0);
    this.newPoint.shape = this.createPointShape(points.slice(oldCount), oldCount);
  }

  private createPointShape(points: readonly PlotPoint[], firstIndex: number): Shape {
    const shape = new Shape();
    points.forEach(({ value, error }, i) => {
      const x = dropX(firstIndex + i);
      const y = this.viewY(value);
      shape.moveTo(x, this.viewY(value + error)).lineTo(x, this.viewY(value - error));
      shape.moveTo(x + POINT_RADIUS, y).arc(x, y, POINT_RADIUS, 0, 2 * Math.PI);
    });
    return shape;
  }
}

function dropX(index: number): number {
  return ((index + 0.75) * CHART_WIDTH) / (DROP_COUNT + 0.5);
}
