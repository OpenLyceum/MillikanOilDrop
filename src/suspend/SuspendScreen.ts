/**
 * SuspendScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createSuspendIcon() in src/common/MillikanOilDropScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createSuspendIcon } from "../common/MillikanOilDropScreenIcons.js";
import MillikanOilDropColors from "../MillikanOilDropColors.js";
import { SuspendModel } from "./model/SuspendModel.js";
import { SuspendKeyboardHelpContent } from "./view/SuspendKeyboardHelpContent.js";
import { SuspendScreenView } from "./view/SuspendScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type SuspendScreenOptions = ScreenOptions & { tandem: Tandem };

export class SuspendScreen extends Screen<SuspendModel, SuspendScreenView> {
  public constructor(options: SuspendScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new SuspendModel(),
      // View factory — receives the model instance
      (model) =>
        new SuspendScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<SuspendScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: MillikanOilDropColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new SuspendKeyboardHelpContent(),
          homeScreenIcon: createSuspendIcon(),
          navigationBarIcon: createSuspendIcon(),
        },
        options,
      ),
    );
  }
}
