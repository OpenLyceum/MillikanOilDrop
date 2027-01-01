/**
 * createDropTimeControl.ts
 *
 * Play, pause, step and speed controls for a moving drop. A step says the time and
 * where the drop is.
 */

import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { TimeControlNode } from "scenerystack/scenery-phet";
import { StringManager } from "../../i18n/StringManager.js";
import { STEP_BUTTON_TIME } from "../../MillikanOilDropConstants.js";
import {
  FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
  TIME_CONTROL_SPEED_RADIO_OPTIONS,
} from "../MillikanOilDropButtonOptions.js";
import type { TimeModel } from "../TimeModel.js";

type MovingDropModel = {
  readonly timer: TimeModel;
  advance: (elapsed: number) => void;
};

/** @param describeState - where the drop is at the present time */
export function createDropTimeControl(model: MovingDropModel, describeState: () => string): TimeControlNode {
  const a11y = StringManager.getInstance().getCommonA11yStrings();
  const { timer } = model;
  const timeControl = new TimeControlNode(timer.isPlayingProperty, {
    ...TIME_CONTROL_SPEED_RADIO_OPTIONS,
    timeSpeedProperty: timer.timeSpeedProperty,
    timeSpeeds: [...timer.timeSpeeds],
    playPauseStepButtonOptions: {
      ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
      stepForwardButtonOptions: {
        ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS.stepForwardButtonOptions,
        listener: () => {
          model.advance(STEP_BUTTON_TIME);
          const time = StringUtils.fillIn(a11y.timePatternStringProperty.value, {
            time: toFixed(timer.timeProperty.value, 2),
          });
          timeControl.addAccessibleContextResponse(`${time} ${describeState()}`);
        },
      },
    },
  });
  return timeControl;
}
