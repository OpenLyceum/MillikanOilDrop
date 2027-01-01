/**
 * createNextDropButton.ts
 *
 * Brings in another drop and says its number.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import type { RectangularPushButton } from "scenerystack/sun";
import { StringManager } from "../../i18n/StringManager.js";
import { createPushButton } from "./createPushButton.js";

export function createNextDropButton(
  model: { readonly dropIndexProperty: TReadOnlyProperty<number>; nextDrop: () => void },
  maxTextWidth: number,
): RectangularPushButton {
  const a11y = StringManager.getInstance().getCommonA11yStrings();
  return createPushButton({
    label: StringManager.getInstance().getCommonStrings().nextDropStringProperty,
    helpText: a11y.nextDropHelpStringProperty,
    maxTextWidth,
    press: () => {
      model.nextDrop();
      return StringUtils.fillIn(a11y.nextDropResponsePatternStringProperty, {
        number: model.dropIndexProperty.value + 1,
      });
    },
  });
}
