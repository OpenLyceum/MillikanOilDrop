/**
 * createDropTimer.ts
 *
 * The clock of the screens with a moving drop, with their three speeds.
 */

import { TimeSpeed } from "scenerystack/scenery-phet";
import { FAST_TIME_FACTOR, NORMAL_TIME_FACTOR, SLOW_TIME_FACTOR } from "../../MillikanOilDropConstants.js";
import { TimeModel } from "../TimeModel.js";

export function createDropTimer(): TimeModel {
  return new TimeModel({
    timeSpeedMultipliers: new Map([
      [TimeSpeed.FAST, FAST_TIME_FACTOR],
      [TimeSpeed.NORMAL, NORMAL_TIME_FACTOR],
      [TimeSpeed.SLOW, SLOW_TIME_FACTOR],
    ]),
  });
}
