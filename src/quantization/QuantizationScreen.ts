/**
 * QuantizationScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createQuantizationIcon() in src/common/MillikanOilDropScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createQuantizationIcon } from "../common/MillikanOilDropScreenIcons.js";
import MillikanOilDropColors from "../MillikanOilDropColors.js";
import { QuantizationModel } from "./model/QuantizationModel.js";
import { QuantizationKeyboardHelpContent } from "./view/QuantizationKeyboardHelpContent.js";
import { QuantizationScreenView } from "./view/QuantizationScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type QuantizationScreenOptions = ScreenOptions & { tandem: Tandem };

export class QuantizationScreen extends Screen<QuantizationModel, QuantizationScreenView> {
  public constructor(options: QuantizationScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new QuantizationModel(),
      // View factory — receives the model instance
      (model) =>
        new QuantizationScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<QuantizationScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: MillikanOilDropColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new QuantizationKeyboardHelpContent(),
          homeScreenIcon: createQuantizationIcon(),
          navigationBarIcon: createQuantizationIcon(),
        },
        options,
      ),
    );
  }
}
