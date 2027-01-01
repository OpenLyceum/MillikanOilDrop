/**
 * MillikanOilDropScreenIcons.ts
 *
 * Programmatic home-screen / navigation-bar icons for each screen, drawn on the
 * standard 548 × 373 canvas.
 */

import { Shape } from "scenerystack/kite";
import { Circle, Line, Node, Path, Rectangle } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { ScreenIcon } from "scenerystack/sim";
import MillikanOilDropColors from "../MillikanOilDropColors.js";

const W = 548;
const H = 373;
const CENTER_X = W / 2;
const CENTER_Y = H / 2;
const PLATE_TOP = 34;
const PLATE_HEIGHT = 44;
const PLATE_LEFT = 90;

const colors = MillikanOilDropColors;

function iconFrom(...children: Node[]): ScreenIcon {
  const background = new Rectangle(0, 0, W, H, { fill: colors.backgroundColorProperty });
  return new ScreenIcon(new Node({ children: [background, ...children], clipArea: Shape.rect(0, 0, W, H) }), {
    maxIconWidthProportion: 1,
    maxIconHeightProportion: 1,
    fill: colors.backgroundColorProperty,
  });
}

function createDrop(x: number, y: number, radius: number): Circle {
  return new Circle(radius, { x, y, fill: colors.oilColorProperty });
}

/** A drop falls past two lines. */
export function createTerminalSpeedIcon(): ScreenIcon {
  return iconFrom(
    ...[95, 300].map(
      (y) => new Line(70, y, W - 70, y, { stroke: colors.timingLineColorProperty, lineWidth: 12, lineDash: [34, 22] }),
    ),
    new ArrowNode(CENTER_X, 150, CENTER_X, 275, {
      headWidth: 56,
      headHeight: 42,
      tailWidth: 20,
      stroke: null,
      fill: colors.netWeightColorProperty,
    }),
    createDrop(CENTER_X, 140, 42),
  );
}

/** A drop hovers between charged plates. */
export function createSuspendIcon(): ScreenIcon {
  const signs = new Shape();
  for (let x = PLATE_LEFT + 46; x < W - PLATE_LEFT; x += 92) {
    const topY = PLATE_TOP + PLATE_HEIGHT / 2;
    const bottomY = H - topY;
    signs.moveTo(x - 13, topY).lineTo(x + 13, topY);
    signs.moveTo(x, topY - 13).lineTo(x, topY + 13);
    signs.moveTo(x - 13, bottomY).lineTo(x + 13, bottomY);
  }
  return iconFrom(
    ...[PLATE_TOP, H - PLATE_TOP - PLATE_HEIGHT].map(
      (y) =>
        new Rectangle(PLATE_LEFT, y, W - 2 * PLATE_LEFT, PLATE_HEIGHT, {
          cornerRadius: 8,
          fill: colors.plateColorProperty,
        }),
    ),
    new Path(signs, { stroke: colors.plateSignColorProperty, lineWidth: 7 }),
    createDrop(CENTER_X, CENTER_Y, 42),
  );
}

/** Charges sit on evenly spaced lines. */
export function createQuantizationIcon(): ScreenIcon {
  const spacing = 74;
  const lineY = (multiple: number) => H - 20 - multiple * spacing;
  return iconFrom(
    ...[1, 2, 3, 4].map(
      (multiple) =>
        new Line(50, lineY(multiple), W - 50, lineY(multiple), {
          stroke: colors.spacingLineColorProperty,
          lineWidth: 8,
        }),
    ),
    ...[2, 4, 1, 3, 2].map((multiple, i) => createDrop(104 + i * 85, lineY(multiple), 22)),
  );
}
