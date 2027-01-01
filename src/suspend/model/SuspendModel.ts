/**
 * SuspendModel.ts
 *
 * A charged drop of known radius between two plates. Students choose the voltage and
 * its direction so that the drop hovers, which gives the size and sign of its charge.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { clamp } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { createDropTimer } from "../../common/model/createDropTimer.js";
import {
  chargeFromHovering,
  electricForceOn,
  netWeightOf,
  terminalVelocityOf,
} from "../../common/model/dropPhysics.js";
import {
  ELEMENTARY_CHARGE,
  HOVER_TOLERANCE,
  PLATE_GAP,
  SUSPEND_START_DEPTH,
  VOLTAGE_RANGE,
} from "../../MillikanOilDropConstants.js";

export type Sign = "positive" | "negative";

export type ChargedDrop = {
  /** µm */
  readonly radius: number;
  /** 10⁻¹⁹ C, with its sign */
  readonly charge: number;
};

/** What the student found for one drop. */
type ChargeResult = {
  readonly dropIndex: number;
  readonly sign: Sign;
  /** 10⁻¹⁹ C, without its sign */
  readonly size: number;
};

export type SuspendVerdict = "noVoltage" | "rising" | "falling" | "wrongSign" | "correct";

function createDrop(radius: number, elementaryCharges: number): ChargedDrop {
  return { radius, charge: elementaryCharges * ELEMENTARY_CHARGE };
}

/** The first one is positive, so that the plates have to be reversed to hold it. */
export const CHARGED_DROPS: readonly [ChargedDrop, ...ChargedDrop[]] = [
  createDrop(1, 5),
  createDrop(0.8, -2),
  createDrop(1.3, -6),
  createDrop(0.7, 1),
  createDrop(1.2, -4),
  createDrop(0.9, 3),
];

export class SuspendModel implements TModel {
  public readonly timer = createDropTimer();
  public readonly dropIndexProperty = new NumberProperty(0);
  public readonly dropProperty: TReadOnlyProperty<ChargedDrop>;

  /** Distance below the top plate (mm). */
  public readonly depthProperty = new NumberProperty(SUSPEND_START_DEPTH);

  public readonly voltageSizeProperty = new NumberProperty(0, { range: VOLTAGE_RANGE });
  public readonly topPlateProperty = new Property<Sign>("positive");
  /** Voltage of the top plate less that of the bottom plate (V). */
  public readonly voltageProperty: TReadOnlyProperty<number>;

  /** Downward velocity when nothing is in the way (mm/s). */
  public readonly velocityProperty: TReadOnlyProperty<number>;
  /** Whether the drop is pressed against a plate. */
  public readonly isAtPlateProperty: TReadOnlyProperty<boolean>;

  public readonly showForcesProperty = new BooleanProperty(false);

  /** The sign that the student chooses, and the judgment of it, or null before they ask. */
  public readonly signChoiceProperty = new Property<Sign>("negative");
  public readonly verdictProperty = new Property<SuspendVerdict | null>(null);

  /** Charges found so far, in the order of the drops. */
  public readonly resultsProperty = new Property<readonly ChargeResult[]>([]);

  public constructor() {
    this.dropProperty = new DerivedProperty(
      [this.dropIndexProperty],
      (index) => CHARGED_DROPS[index] ?? CHARGED_DROPS[0],
    );
    this.voltageProperty = new DerivedProperty([this.voltageSizeProperty, this.topPlateProperty], (size, topPlate) =>
      topPlate === "positive" ? size : -size,
    );
    this.velocityProperty = new DerivedProperty([this.dropProperty, this.voltageProperty], (drop, voltage) =>
      terminalVelocityOf(drop.radius, drop.charge, voltage),
    );
    this.isAtPlateProperty = new DerivedProperty(
      [this.depthProperty, this.velocityProperty],
      (depth, velocity) => (depth <= 0 && velocity < 0) || (depth >= PLATE_GAP && velocity > 0),
    );
    const clearVerdict = () => {
      this.verdictProperty.value = null;
    };
    this.dropIndexProperty.lazyLink(clearVerdict);
    this.voltageProperty.lazyLink(clearVerdict);
    this.signChoiceProperty.lazyLink(clearVerdict);
  }

  public step(dt: number): void {
    const elapsed = this.timer.scaledDt(dt);
    if (elapsed > 0) {
      this.advance(elapsed);
    }
  }

  /** Lets the drop move for a while, playing or not. */
  public advance(elapsed: number): void {
    this.timer.advance(elapsed);
    this.depthProperty.value = clamp(this.depthProperty.value + this.velocityProperty.value * elapsed, 0, PLATE_GAP);
  }

  public nextDrop(): void {
    this.timer.isPlayingProperty.value = false;
    this.timer.timeProperty.value = 0;
    this.voltageSizeProperty.reset();
    this.depthProperty.reset();
    this.dropIndexProperty.value = (this.dropIndexProperty.value + 1) % CHARGED_DROPS.length;
  }

  /** Judges the voltage and the sign, and writes the charge down when both are right. */
  public check(): void {
    const verdict = this.judge();
    this.verdictProperty.value = verdict;
    if (verdict === "correct") {
      const dropIndex = this.dropIndexProperty.value;
      const result: ChargeResult = {
        dropIndex,
        sign: this.signChoiceProperty.value,
        size: chargeFromHovering(this.dropProperty.value.radius, this.voltageSizeProperty.value),
      };
      this.resultsProperty.value = [
        ...this.resultsProperty.value.filter((other) => other.dropIndex !== dropIndex),
        result,
      ].sort((a, b) => a.dropIndex - b.dropIndex);
    }
  }

  private judge(): SuspendVerdict {
    const { radius, charge } = this.dropProperty.value;
    const voltage = this.voltageProperty.value;
    if (voltage === 0) {
      return "noVoltage";
    }
    const netWeight = netWeightOf(radius);
    const excess = (netWeight + electricForceOn(charge, voltage)) / netWeight;
    if (Math.abs(excess) > HOVER_TOLERANCE) {
      return excess > 0 ? "falling" : "rising";
    }
    return this.signChoiceProperty.value === (charge > 0 ? "positive" : "negative") ? "correct" : "wrongSign";
  }

  public reset(): void {
    this.timer.reset();
    this.dropIndexProperty.reset();
    this.depthProperty.reset();
    this.voltageSizeProperty.reset();
    this.topPlateProperty.reset();
    this.showForcesProperty.reset();
    this.signChoiceProperty.reset();
    this.verdictProperty.reset();
    this.resultsProperty.reset();
  }

  public dispose(): void {
    this.isAtPlateProperty.dispose();
    this.velocityProperty.dispose();
    this.voltageProperty.dispose();
    this.dropProperty.dispose();
    this.resultsProperty.dispose();
    this.verdictProperty.dispose();
    this.signChoiceProperty.dispose();
    this.showForcesProperty.dispose();
    this.topPlateProperty.dispose();
    this.voltageSizeProperty.dispose();
    this.depthProperty.dispose();
    this.dropIndexProperty.dispose();
    this.timer.dispose();
  }
}
