/**
 * TerminalSpeedScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createTerminalSpeedIcon() in src/common/MillikanOilDropScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createTerminalSpeedIcon } from "../common/MillikanOilDropScreenIcons.js";
import MillikanOilDropColors from "../MillikanOilDropColors.js";
import { TerminalSpeedModel } from "./model/TerminalSpeedModel.js";
import { TerminalSpeedKeyboardHelpContent } from "./view/TerminalSpeedKeyboardHelpContent.js";
import { TerminalSpeedScreenView } from "./view/TerminalSpeedScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type TerminalSpeedScreenOptions = ScreenOptions & { tandem: Tandem };

export class TerminalSpeedScreen extends Screen<TerminalSpeedModel, TerminalSpeedScreenView> {
  public constructor(options: TerminalSpeedScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new TerminalSpeedModel(),
      // View factory — receives the model instance
      (model) =>
        new TerminalSpeedScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<TerminalSpeedScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: MillikanOilDropColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new TerminalSpeedKeyboardHelpContent(),
          homeScreenIcon: createTerminalSpeedIcon(),
          navigationBarIcon: createTerminalSpeedIcon(),
        },
        options,
      ),
    );
  }
}
