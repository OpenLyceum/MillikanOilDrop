/**
 * createText.ts
 *
 * One line of themed text that shrinks to fit a width, for titles and readouts.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Text, type TextOptions } from "scenerystack/scenery";
import MillikanOilDropColors from "../../MillikanOilDropColors.js";
import { FONTS } from "../../MillikanOilDropConstants.js";

export function createText(string: TReadOnlyProperty<string>, maxWidth: number, options?: TextOptions): Text {
  return new Text(string, {
    font: FONTS.LABEL,
    fill: MillikanOilDropColors.textColorProperty,
    maxWidth,
    ...options,
  });
}
