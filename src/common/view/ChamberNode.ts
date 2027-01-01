/**
 * ChamberNode.ts
 *
 * The space between the plates, seen through the microscope, with a scale in
 * millimeters and the drop. The drop is drawn far larger than it is, and always at the
 * same size, so that it gives its radius away to nobody.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Circle, type Color, Line, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { StringManager } from "../../i18n/StringManager.js";
import MillikanOilDropColors from "../../MillikanOilDropColors.js";
import { CHAMBER_WIDTH, FONTS, PLATE_GAP, VOLTAGE_RANGE } from "../../MillikanOilDropConstants.js";
import { createText } from "./createText.js";

const SCALE_WIDTH = 46;
const PLATE_WIDTH = CHAMBER_WIDTH - SCALE_WIDTH;
const PLATE_HEIGHT = 20;
const PIXELS_PER_MM = 86;
const GAP_HEIGHT = PLATE_GAP * PIXELS_PER_MM;
const DROP_X = SCALE_WIDTH + PLATE_WIDTH / 2;
const DROP_RADIUS = 8;
const TICK_SPACING = 0.5;

const SIGN_COUNT = 7;
const SIGN_SIZE = 9;
const FIELD_ARROW_COUNT = 6;
const MAX_FIELD_ARROW = 120;
const MIN_FIELD_ARROW = 14;

const PIXELS_PER_FEMTONEWTON = 0.9;
/** Shorter force arrows cannot be told from nothing. */
const MIN_FORCE_ARROW = 3;
const FORCE_ARROW_OPTIONS = { headWidth: 16, headHeight: 12, tailWidth: 7, isHeadDynamic: true, stroke: null };

const viewY = (depth: number) => PLATE_HEIGHT + depth * PIXELS_PER_MM;

/** A line across the chamber with its name. */
type ChamberLine = {
  /** mm below the top plate */
  readonly depth: number;
  readonly name: TReadOnlyProperty<string>;
};

/** A force on the drop, drawn as a vertical arrow beside its center. */
type ChamberForce = {
  readonly color: TReadOnlyProperty<Color>;
  /** fN, positive when it points down */
  readonly valueProperty: TReadOnlyProperty<number>;
};

type ChamberOptions = {
  readonly lines?: readonly ChamberLine[];
  /** Top plate less bottom plate (V). */
  readonly voltageProperty?: TReadOnlyProperty<number>;
  readonly forces?: readonly ChamberForce[];
  readonly showForcesProperty?: TReadOnlyProperty<boolean>;
};

/** Lives as long as its screen, so it has no dispose. */
export class ChamberNode extends Node {
  /** @param depthProperty - distance of the drop below the top plate (mm) */
  public constructor(depthProperty: TReadOnlyProperty<number>, options: ChamberOptions) {
    super();
    const colors = MillikanOilDropColors;
    const { lines = [], voltageProperty, forces = [], showForcesProperty } = options;

    this.children = [
      new Rectangle(SCALE_WIDTH, PLATE_HEIGHT, PLATE_WIDTH, GAP_HEIGHT, { fill: colors.chamberColorProperty }),
      createScale(),
      ...[0, PLATE_HEIGHT + GAP_HEIGHT].map(
        (y) =>
          new Rectangle(SCALE_WIDTH, y, PLATE_WIDTH, PLATE_HEIGHT, {
            cornerRadius: 3,
            fill: colors.plateColorProperty,
          }),
      ),
      ...lines.map(createLine),
    ];
    if (voltageProperty) {
      this.addChild(createPlateSigns(voltageProperty));
      this.addChild(createFieldArrows(voltageProperty));
    }

    const drop = new Node({
      x: DROP_X,
      children: [
        ...forces.map((force, i) => createForceArrow(force, (i - (forces.length - 1) / 2) * 14, showForcesProperty)),
        new Circle(DROP_RADIUS, { fill: colors.oilColorProperty }),
        new Circle(DROP_RADIUS / 4, { fill: colors.controlSurfaceColorProperty, x: -2.5, y: -3, opacity: 0.8 }),
      ],
    });
    depthProperty.link((depth) => {
      // At a plate the edge of the drop touches it, rather than the center.
      drop.y = Math.max(PLATE_HEIGHT + DROP_RADIUS, Math.min(PLATE_HEIGHT + GAP_HEIGHT - DROP_RADIUS, viewY(depth)));
    });
    this.addChild(drop);
  }
}

function createScale(): Node {
  const colors = MillikanOilDropColors;
  const ticks = new Shape();
  const labels: Node[] = [];
  for (let depth = 0; depth <= PLATE_GAP; depth += TICK_SPACING) {
    const y = viewY(depth);
    const isWhole = Number.isInteger(depth);
    ticks.moveTo(SCALE_WIDTH - 3, y).lineTo(SCALE_WIDTH - (isWhole ? 13 : 8), y);
    if (isWhole) {
      labels.push(
        new Text(toFixed(depth, 0), {
          font: FONTS.SMALL,
          fill: colors.textColorProperty,
          right: SCALE_WIDTH - 17,
          centerY: y,
        }),
      );
    }
  }
  const unit = createText(StringManager.getInstance().getCommonStrings().millimetersStringProperty, 30, {
    font: FONTS.SMALL,
    left: 0,
    centerY: viewY(0.5),
  });
  return new Node({ children: [new Path(ticks, { stroke: colors.axisColorProperty }), ...labels, unit] });
}

function createLine({ depth, name }: ChamberLine): Node {
  const y = viewY(depth);
  const color = MillikanOilDropColors.timingLineColorProperty;
  return new Node({
    children: [
      new Line(SCALE_WIDTH, y, CHAMBER_WIDTH, y, { stroke: color, lineWidth: 1.5, lineDash: [8, 5] }),
      createText(name, PLATE_WIDTH / 2 - 24, { font: FONTS.SMALL, fill: color, left: SCALE_WIDTH + 6, bottom: y - 3 }),
    ],
  });
}

function createPlateSigns(voltageProperty: TReadOnlyProperty<number>): Node {
  const createRow = (isPlus: boolean) => {
    const shape = new Shape();
    for (let i = 0; i < SIGN_COUNT; i++) {
      const x = SCALE_WIDTH + ((i + 0.5) * PLATE_WIDTH) / SIGN_COUNT;
      shape.moveTo(x - SIGN_SIZE / 2, 0).lineTo(x + SIGN_SIZE / 2, 0);
      if (isPlus) {
        shape.moveTo(x, -SIGN_SIZE / 2).lineTo(x, SIGN_SIZE / 2);
      }
    }
    return new Path(shape, { stroke: MillikanOilDropColors.plateSignColorProperty, lineWidth: 2.5 });
  };
  const plus = createRow(true);
  const minus = createRow(false);
  const signs = new Node({ children: [plus, minus] });
  const top = PLATE_HEIGHT / 2;
  const bottom = top + PLATE_HEIGHT + GAP_HEIGHT;
  voltageProperty.link((voltage) => {
    signs.visible = voltage !== 0;
    plus.y = voltage > 0 ? top : bottom;
    minus.y = voltage > 0 ? bottom : top;
  });
  return signs;
}

/** Arrows from the positive to the negative plate, longer in a stronger field. */
function createFieldArrows(voltageProperty: TReadOnlyProperty<number>): Node {
  const arrows = Array.from({ length: FIELD_ARROW_COUNT }, (_, i) => {
    const x = SCALE_WIDTH + ((i + 0.5) * PLATE_WIDTH) / FIELD_ARROW_COUNT;
    return new ArrowNode(x, 0, x, 1, {
      headWidth: 11,
      headHeight: 10,
      tailWidth: 3,
      stroke: null,
      fill: MillikanOilDropColors.fieldColorProperty,
    });
  });
  const centerY = viewY(PLATE_GAP / 2);
  voltageProperty.link((voltage) => {
    const size = MIN_FIELD_ARROW + (Math.abs(voltage) / VOLTAGE_RANGE.max) * (MAX_FIELD_ARROW - MIN_FIELD_ARROW);
    const half = (Math.sign(voltage) * size) / 2;
    for (const arrow of arrows) {
      arrow.visible = voltage !== 0;
      if (voltage !== 0) {
        arrow.setTailAndTip(arrow.tailX, centerY - half, arrow.tailX, centerY + half);
      }
    }
  });
  return new Node({ children: arrows });
}

function createForceArrow(
  { color, valueProperty }: ChamberForce,
  x: number,
  visibleProperty?: TReadOnlyProperty<boolean>,
): Node {
  const arrow = new ArrowNode(x, 0, x, 1, { ...FORCE_ARROW_OPTIONS, fill: color });
  valueProperty.link((value) => {
    const length = value * PIXELS_PER_FEMTONEWTON;
    arrow.visible = Math.abs(length) >= MIN_FORCE_ARROW;
    if (arrow.visible) {
      arrow.setTailAndTip(x, 0, x, length);
    }
  });
  return new Node({ children: [arrow], ...(visibleProperty ? { visibleProperty } : {}) });
}
