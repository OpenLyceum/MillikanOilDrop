import { beforeEach, describe, expect, it } from "vitest";
import { radiusFromSpeed, terminalVelocityOf } from "../../../src/common/model/dropPhysics.js";
import {
  PLATE_GAP,
  RADIUS_RANGE,
  RELEASE_DEPTH,
  START_LINE_DEPTH,
  STOP_LINE_DEPTH,
  TIMED_DROP_RADII,
} from "../../../src/MillikanOilDropConstants.js";
import { TerminalSpeedModel } from "../../../src/terminal-speed/model/TerminalSpeedModel.js";

/** Starts and stops the stopwatch when the drop is at these depths. */
function timeBetween(model: TerminalSpeedModel, startDepth: number, stopDepth: number): void {
  const speed = terminalVelocityOf(TIMED_DROP_RADII[model.dropIndexProperty.value] ?? 0);
  model.release();
  model.advance((startDepth - RELEASE_DEPTH) / speed);
  model.toggleTiming();
  model.advance((stopDepth - startDepth) / speed);
  model.toggleTiming();
}

describe("TerminalSpeedModel", () => {
  let model: TerminalSpeedModel;
  beforeEach(() => {
    model = new TerminalSpeedModel();
  });

  it("lets every drop be solved on the grid of the slider, a little late at both lines", () => {
    for (const radius of TIMED_DROP_RADII) {
      timeBetween(model, START_LINE_DEPTH + 0.03, STOP_LINE_DEPTH + 0.06);
      const speed = model.timingProperty.value?.speed ?? 0;
      model.radiusProperty.value = Math.round(radiusFromSpeed(speed) * 100) / 100;
      model.checkRadius();
      expect(model.verdictProperty.value).toBe("balanced");
      expect(Math.abs(model.radiusProperty.value / radius - 1)).toBeLessThan(0.03);
      expect(RADIUS_RANGE.contains(radius)).toBe(true);
      model.nextDrop();
    }
    expect(model.dropIndexProperty.value).toBe(0);
  });

  it("says which force wins, and withdraws that when the radius changes", () => {
    timeBetween(model, START_LINE_DEPTH, STOP_LINE_DEPTH);
    model.radiusProperty.value = 1.3;
    model.checkRadius();
    expect(model.verdictProperty.value).toBe("weightWins");
    model.radiusProperty.value = 0.9;
    expect(model.verdictProperty.value).toBeNull();
    model.checkRadius();
    expect(model.verdictProperty.value).toBe("dragWins");
  });

  it("rejects a timing that missed the lines", () => {
    timeBetween(model, RELEASE_DEPTH, STOP_LINE_DEPTH);
    model.checkRadius();
    expect(model.timingProperty.value?.fallenDistance).toBeCloseTo(2.5, 10);
    expect(model.verdictProperty.value).toBe("badTiming");
  });

  it("ignores a stopwatch started and stopped at the same moment, and a check without a timing", () => {
    model.toggleTiming();
    model.toggleTiming();
    model.checkRadius();
    expect(model.timingProperty.value).toBeNull();
    expect(model.timingStartProperty.value).toBeNull();
    expect(model.verdictProperty.value).toBeNull();
  });

  it("stops at the plate, and falls again on the next play", () => {
    model.timer.isPlayingProperty.value = true;
    for (let i = 0; i < 100; i++) {
      model.step(1);
    }
    expect(model.depthProperty.value).toBe(PLATE_GAP);
    expect(model.timer.isPlayingProperty.value).toBe(false);
    model.timer.isPlayingProperty.value = true;
    expect(model.depthProperty.value).toBe(RELEASE_DEPTH);
  });

  it("resets everything", () => {
    timeBetween(model, START_LINE_DEPTH, STOP_LINE_DEPTH);
    model.checkRadius();
    model.nextDrop();
    model.reset();
    expect(model.dropIndexProperty.value).toBe(0);
    expect(model.timingProperty.value).toBeNull();
    expect(model.verdictProperty.value).toBeNull();
    expect(model.depthProperty.value).toBe(RELEASE_DEPTH);
  });
});
