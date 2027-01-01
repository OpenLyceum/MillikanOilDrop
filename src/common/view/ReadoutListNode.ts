/**
 * ReadoutListNode.ts
 *
 * A heading with rows of names on the left and values on the right.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { type Color, Line, Node } from "scenerystack/scenery";
import MillikanOilDropColors from "../../MillikanOilDropColors.js";
import { FONTS, MIDDLE_COLUMN_WIDTH } from "../../MillikanOilDropConstants.js";
import { createText } from "./createText.js";

const ROW_HEIGHT = 22;
const HEADING_HEIGHT = 27;
const LABEL_WIDTH = 200;
const GAP = 10;

type ReadoutRow = {
  readonly label: TReadOnlyProperty<string>;
  readonly value: TReadOnlyProperty<string>;
  readonly color?: TReadOnlyProperty<Color>;
};

/** Lives as long as its screen, so it has no dispose. */
export class ReadoutListNode extends Node {
  public constructor(heading: TReadOnlyProperty<string>, rows: readonly ReadoutRow[]) {
    super({
      children: [
        createText(heading, MIDDLE_COLUMN_WIDTH, { font: FONTS.TITLE, top: 0 }),
        new Line(0, HEADING_HEIGHT - 6, MIDDLE_COLUMN_WIDTH, HEADING_HEIGHT - 6, {
          stroke: MillikanOilDropColors.gridColorProperty,
        }),
        ...rows.flatMap(({ label, value, color = MillikanOilDropColors.textColorProperty }, i) => {
          const top = HEADING_HEIGHT + i * ROW_HEIGHT;
          return [
            createText(label, LABEL_WIDTH, { fill: color, top }),
            createText(value, MIDDLE_COLUMN_WIDTH - LABEL_WIDTH - GAP, { fill: color, left: LABEL_WIDTH + GAP, top }),
          ];
        }),
      ],
    });
  }
}
