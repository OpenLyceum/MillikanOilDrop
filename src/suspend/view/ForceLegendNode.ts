/**
 * ForceLegendNode.ts
 *
 * Names of the force arrows on the drop.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { type Color, HBox, Rectangle, VBox } from "scenerystack/scenery";
import { createText } from "../../common/view/createText.js";
import { MIDDLE_COLUMN_WIDTH } from "../../MillikanOilDropConstants.js";

const SWATCH_WIDTH = 22;

/** Lives as long as its screen, so it has no dispose. */
export class ForceLegendNode extends VBox {
  public constructor(
    entries: ReadonlyArray<{ name: TReadOnlyProperty<string>; color: TReadOnlyProperty<Color> }>,
    visibleProperty: TReadOnlyProperty<boolean>,
  ) {
    super({
      spacing: 6,
      align: "left",
      visibleProperty,
      children: entries.map(
        ({ name, color }) =>
          new HBox({
            spacing: 8,
            children: [
              new Rectangle(0, 0, SWATCH_WIDTH, 7, { fill: color }),
              createText(name, MIDDLE_COLUMN_WIDTH - SWATCH_WIDTH - 8),
            ],
          }),
      ),
    });
  }
}
