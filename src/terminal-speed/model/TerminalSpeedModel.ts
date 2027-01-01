/**
 * TerminalSpeedModel.ts
 *
 * A drop falls without a field. Students time it between two lines, and then look for
 * the radius at which drag at that speed balances the weight.
 */

import { DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import { createDropTimer } from "../../common/model/createDropTimer.js";
import { dragOn, netWeightOf, terminalVelocityOf } from "../../common/model/dropPhysics.js";
import {
  BALANCE_TOLERANCE,
  PLATE_GAP,
  RADIUS_DEFAULT,
  RADIUS_RANGE,
  RELEASE_DEPTH,
  TIMED_DISTANCE,
  TIMED_DROP_RADII,
  TIMING_TOLERANCE,
} from "../../MillikanOilDropConstants.js";

/** A finished timing of the fall. */
export type Timing = {
  /** What the stopwatch shows (s). */
  readonly duration: number;
  /** The timed distance divided by the duration (mm/s). */
  readonly speed: number;
  /** How far the drop really fell in that time (mm). */
  readonly fallenDistance: number;
  /** Whether that is the distance between the lines. */
  readonly isGood: boolean;
};

export type RadiusVerdict = "badTiming" | "weightWins" | "dragWins" | "balanced";

export class TerminalSpeedModel implements TModel {
  /** Time since the release. */
  public readonly timer = createDropTimer();
  public readonly dropIndexProperty = new NumberProperty(0);

  /** Distance below the top plate (mm). */
  public readonly depthProperty: TReadOnlyProperty<number>;

  /** When the stopwatch was started (s after the release), or null if it is not running. */
  public readonly timingStartProperty = new Property<number | null>(null);
  public readonly timingProperty = new Property<Timing | null>(null);

  /** The radius that the student tries (µm). */
  public readonly radiusProperty = new NumberProperty(RADIUS_DEFAULT, { range: RADIUS_RANGE });
  /** Judgment of that radius, or null before the student asks. */
  public readonly verdictProperty = new Property<RadiusVerdict | null>(null);

  public constructor() {
    this.depthProperty = new DerivedProperty([this.timer.timeProperty, this.dropIndexProperty], (time, index) =>
      Math.min(PLATE_GAP, RELEASE_DEPTH + terminalVelocityOf(radiusOfDrop(index)) * time),
    );
    this.radiusProperty.lazyLink(() => {
      this.verdictProperty.value = null;
    });
    this.timingProperty.lazyLink(() => {
      this.verdictProperty.value = null;
    });
    // Playing again after the landing starts a new fall.
    this.timer.isPlayingProperty.lazyLink((isPlaying) => {
      if (isPlaying && this.hasLanded) {
        this.release();
      }
    });
  }

  public get hasLanded(): boolean {
    return this.depthProperty.value >= PLATE_GAP;
  }

  public step(dt: number): void {
    const elapsed = this.timer.scaledDt(dt);
    if (elapsed > 0) {
      this.advance(elapsed);
    }
  }

  /** Lets the drop fall for a while, playing or not. */
  public advance(elapsed: number): void {
    if (!this.hasLanded) {
      this.timer.advance(elapsed);
    }
    if (this.hasLanded) {
      this.timer.isPlayingProperty.value = false;
    }
  }

  /** Puts the same drop back where it started, and clears the stopwatch. */
  public release(): void {
    this.timer.timeProperty.value = 0;
    this.timingStartProperty.value = null;
    this.timingProperty.value = null;
  }

  public nextDrop(): void {
    this.timer.isPlayingProperty.value = false;
    this.release();
    this.dropIndexProperty.value = (this.dropIndexProperty.value + 1) % TIMED_DROP_RADII.length;
  }

  /** Starts or stops the stopwatch. */
  public toggleTiming(): void {
    const start = this.timingStartProperty.value;
    const now = this.timer.timeProperty.value;
    if (start === null) {
      this.timingProperty.value = null;
      this.timingStartProperty.value = now;
      return;
    }
    this.timingStartProperty.value = null;
    const duration = now - start;
    // Nothing was timed if the clock did not move.
    if (duration > 0) {
      const trueSpeed = terminalVelocityOf(radiusOfDrop(this.dropIndexProperty.value));
      const startDepth = RELEASE_DEPTH + trueSpeed * start;
      const fallenDistance = this.depthProperty.value - startDepth;
      this.timingProperty.value = {
        duration,
        speed: TIMED_DISTANCE / duration,
        fallenDistance,
        isGood: Math.abs(fallenDistance / TIMED_DISTANCE - 1) <= TIMING_TOLERANCE,
      };
    }
  }

  public checkRadius(): void {
    const timing = this.timingProperty.value;
    if (timing) {
      const radius = this.radiusProperty.value;
      const ratio = netWeightOf(radius) / dragOn(radius, timing.speed);
      if (!timing.isGood) {
        this.verdictProperty.value = "badTiming";
      } else if (Math.abs(ratio - 1) <= BALANCE_TOLERANCE) {
        this.verdictProperty.value = "balanced";
      } else {
        this.verdictProperty.value = ratio > 1 ? "weightWins" : "dragWins";
      }
    }
  }

  public reset(): void {
    this.timer.reset();
    this.dropIndexProperty.reset();
    this.timingStartProperty.reset();
    this.timingProperty.reset();
    this.radiusProperty.reset();
    this.verdictProperty.reset();
  }

  public dispose(): void {
    this.depthProperty.dispose();
    this.verdictProperty.dispose();
    this.radiusProperty.dispose();
    this.timingProperty.dispose();
    this.timingStartProperty.dispose();
    this.dropIndexProperty.dispose();
    this.timer.dispose();
  }
}

function radiusOfDrop(index: number): number {
  return TIMED_DROP_RADII[index] ?? RADIUS_DEFAULT;
}
