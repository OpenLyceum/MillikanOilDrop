/**
 * createDepthDescriptionProperty.ts
 *
 * Where the drop is, in words.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";

/** @param depthProperty - distance below the top plate (mm) */
export function createDepthDescriptionProperty(depthProperty: TReadOnlyProperty<number>): TReadOnlyProperty<string> {
  return new DerivedProperty(
    [StringManager.getInstance().getCommonA11yStrings().depthPatternStringProperty, depthProperty],
    (pattern, depth) => StringUtils.fillIn(pattern, { depth: toFixed(depth, 2) }),
  );
}
