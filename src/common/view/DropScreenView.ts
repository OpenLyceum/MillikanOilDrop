/**
 * DropScreenView.ts
 *
 * The layout of the screens with a moving drop: the chamber with the time controls
 * under it, a column of measurements, and a control panel on the right.
 */

import { Node } from "scenerystack/scenery";
import type { TimeControlNode } from "scenerystack/scenery-phet";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import { CHAMBER_WIDTH, MIDDLE_COLUMN_LEFT, SCREEN_VIEW_MARGIN } from "../../MillikanOilDropConstants.js";
import type { ChamberNode } from "./ChamberNode.js";
import { createBackground, createResetAllButton } from "./createScreenControls.js";

const MIDDLE_SPACING = 30;

type DropScreenContent = {
  readonly chamber: ChamberNode;
  readonly timeControl: TimeControlNode;
  /** From top to bottom. */
  readonly middleColumn: readonly Node[];
  readonly controlPanel: Node & { readonly focusOrder: Node[] };
};

export class DropScreenView extends ScreenView {
  protected constructor(model: { reset: () => void }, content: DropScreenContent, options: ScreenViewOptions) {
    super(options);
    const a11y = StringManager.getInstance().getCommonA11yStrings();
    const { chamber, timeControl, middleColumn, controlPanel } = content;

    chamber.translate(SCREEN_VIEW_MARGIN, SCREEN_VIEW_MARGIN);
    timeControl.centerX = SCREEN_VIEW_MARGIN + CHAMBER_WIDTH / 2;
    timeControl.bottom = this.layoutBounds.maxY - SCREEN_VIEW_MARGIN;
    let top = SCREEN_VIEW_MARGIN;
    for (const node of middleColumn) {
      node.translate(MIDDLE_COLUMN_LEFT, top);
      top += node.localHeight + MIDDLE_SPACING;
    }
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      a11y.resetAllHelpStringProperty,
      a11y.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
      },
    );
    for (const node of [
      createBackground(this.layoutBounds),
      chamber,
      ...middleColumn,
      timeControl,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }

    this.addChild(new Node({ pdomOrder: [timeControl, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
