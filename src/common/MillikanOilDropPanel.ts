/**
 * MillikanOilDropPanel.ts
 *
 * A pre-themed Panel that automatically uses MillikanOilDropColors for background and
 * border. Use this for all control panels and info boxes in the sim so that
 * default / projector mode switching is handled automatically.
 *
 * ── Basic usage ───────────────────────────────────────────────────────────────
 *
 *   import { MillikanOilDropPanel } from "../../common/MillikanOilDropPanel.js";
 *   import { VBox, Text } from "scenerystack/scenery";
 *
 *   const content = new VBox({
 *     children: [ new Text("label"), slider ],
 *     spacing: 8,
 *   });
 *   const panel = new MillikanOilDropPanel(content);
 *
 * ── Overriding defaults ───────────────────────────────────────────────────────
 *
 *   // Wider margins, sharper corners, custom stroke
 *   const panel = new MillikanOilDropPanel(content, { xMargin: 20, cornerRadius: 0 });
 *
 *   // Transparent background (decorative border only)
 *   const panel = new MillikanOilDropPanel(content, { fill: "transparent" });
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { Node } from "scenerystack/scenery";
import { Panel, type PanelOptions } from "scenerystack/sun";
import MillikanOilDropColors from "../MillikanOilDropColors.js";
import { PANEL_CORNER_RADIUS } from "../MillikanOilDropConstants.js";

/** @public */
export type MillikanOilDropPanelOptions = PanelOptions;

/** Pre-themed Panel wrapper for control panels and info boxes. @public */
export class MillikanOilDropPanel extends Panel {
  public constructor(content: Node, providedOptions?: MillikanOilDropPanelOptions) {
    const options = optionize<MillikanOilDropPanelOptions, EmptySelfOptions, PanelOptions>()(
      {
        fill: MillikanOilDropColors.panelBackgroundColorProperty,
        stroke: MillikanOilDropColors.panelBorderColorProperty,
        cornerRadius: PANEL_CORNER_RADIUS,
        xMargin: 12,
        yMargin: 10,
      },
      providedOptions,
    );
    super(content, options);
  }
}
