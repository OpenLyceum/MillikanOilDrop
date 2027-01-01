/**
 * createPushButton.ts
 *
 * A flat, light push button with a text label.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Text } from "scenerystack/scenery";
import { RectangularPushButton } from "scenerystack/sun";
import { FONTS } from "../../MillikanOilDropConstants.js";
import { FLAT_PANEL_PUSH_BUTTON_OPTIONS, LIGHT_SURFACE_TEXT_FILL } from "../MillikanOilDropButtonOptions.js";

type PushButtonSpec = {
  readonly label: TReadOnlyProperty<string>;
  readonly helpText: TReadOnlyProperty<string>;
  readonly maxTextWidth: number;
  /** Does the work, and returns what to say about the result. */
  readonly press: () => string;
  readonly enabledProperty?: TReadOnlyProperty<boolean>;
};

export function createPushButton(spec: PushButtonSpec): RectangularPushButton {
  const button = new RectangularPushButton({
    ...FLAT_PANEL_PUSH_BUTTON_OPTIONS,
    content: new Text(spec.label, {
      font: FONTS.LABEL,
      fill: LIGHT_SURFACE_TEXT_FILL,
      maxWidth: spec.maxTextWidth,
    }),
    xMargin: 9,
    yMargin: 5,
    listener: () => button.addAccessibleContextResponse(spec.press()),
    accessibleName: spec.label,
    accessibleHelpText: spec.helpText,
    ...(spec.enabledProperty ? { enabledProperty: spec.enabledProperty } : {}),
  });
  return button;
}
