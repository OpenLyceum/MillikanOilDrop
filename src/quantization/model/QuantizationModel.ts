/**
 * QuantizationModel.ts
 *
 * Charges of many drops. Students look for the largest spacing whose multiples match
 * them all, and then see whether a new drop agrees.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import {
  DROP_COUNT,
  DROP_SEED,
  DROPS_PER_BATCH,
  MIN_DROPS_TO_CHECK,
  MISS_THRESHOLD,
  SPACING_DEFAULT,
  SPACING_RANGE,
} from "../../MillikanOilDropConstants.js";
import { chargeFromReading, createDropReadings, type MeasuredCharge } from "./dropMeasurements.js";
import { countMisses, isMiss, judgeSpacing, nearestMultiple, type SpacingFit } from "./spacingFit.js";

/** What the last button press brought to light about the spacing. */
export type SpacingFeedback =
  | {
      readonly kind: "check";
      readonly fit: SpacingFit | "uncorrected";
      readonly misses: number;
      readonly count: number;
      readonly spacing: number;
    }
  | {
      readonly kind: "test";
      readonly drop: MeasuredCharge;
      readonly multiple: number;
      readonly spacing: number;
      readonly agrees: boolean;
      /** Whether the lines are far enough apart for a charge to miss them. */
      readonly isMeaningful: boolean;
    };

export class QuantizationModel implements TModel {
  private readonly readings = createDropReadings(DROP_SEED, DROP_COUNT);

  /** How many drops have been measured. */
  public readonly countProperty = new NumberProperty(0);
  public readonly isCorrectedProperty = new BooleanProperty(true);
  public readonly spacingProperty = new NumberProperty(SPACING_DEFAULT, { range: SPACING_RANGE });

  public readonly chargesProperty: TReadOnlyProperty<readonly MeasuredCharge[]>;
  public readonly canMeasureProperty: TReadOnlyProperty<boolean>;
  public readonly canCheckProperty: TReadOnlyProperty<boolean>;
  public readonly canTestProperty: TReadOnlyProperty<boolean>;

  /** Null before the student asks, and after anything it referred to has changed. */
  public readonly feedbackProperty = new Property<SpacingFeedback | null>(null);

  public constructor() {
    this.chargesProperty = new DerivedProperty([this.countProperty, this.isCorrectedProperty], (count, isCorrected) =>
      this.readings.slice(0, count).map((reading) => chargeFromReading(reading, isCorrected)),
    );
    this.canMeasureProperty = new DerivedProperty([this.countProperty], (count) => count < DROP_COUNT);
    this.canCheckProperty = new DerivedProperty([this.countProperty], (count) => count >= MIN_DROPS_TO_CHECK);
    this.canTestProperty = new DerivedProperty(
      [this.canMeasureProperty, this.canCheckProperty],
      (canMeasure, canCheck) => canMeasure && canCheck,
    );
    const clearFeedback = () => {
      this.feedbackProperty.value = null;
    };
    this.chargesProperty.lazyLink(clearFeedback);
    this.spacingProperty.lazyLink(clearFeedback);
  }

  /** Measures the next few drops, and returns how many. */
  public measureBatch(): number {
    const before = this.countProperty.value;
    this.countProperty.value = Math.min(DROP_COUNT, before + DROPS_PER_BATCH);
    return this.countProperty.value - before;
  }

  public checkSpacing(): void {
    const charges = this.chargesProperty.value;
    const spacing = this.spacingProperty.value;
    this.feedbackProperty.value = {
      kind: "check",
      fit: this.isCorrectedProperty.value ? judgeSpacing(charges, spacing) : "uncorrected",
      misses: countMisses(charges, spacing),
      count: charges.length,
      spacing,
    };
  }

  /** Measures one more drop and compares it with the lines. */
  public testOnNewDrop(): void {
    if (!this.canTestProperty.value) {
      return;
    }
    this.countProperty.value++;
    const drop = this.chargesProperty.value.at(-1);
    if (drop) {
      const spacing = this.spacingProperty.value;
      this.feedbackProperty.value = {
        kind: "test",
        drop,
        multiple: nearestMultiple(drop.charge, spacing),
        spacing,
        agrees: !isMiss(drop, spacing),
        isMeaningful: spacing / 2 > MISS_THRESHOLD * drop.uncertainty,
      };
    }
  }

  public reset(): void {
    this.countProperty.reset();
    this.isCorrectedProperty.reset();
    this.spacingProperty.reset();
    this.feedbackProperty.reset();
  }

  public dispose(): void {
    this.canTestProperty.dispose();
    this.canCheckProperty.dispose();
    this.canMeasureProperty.dispose();
    this.chargesProperty.dispose();
    this.feedbackProperty.dispose();
    this.spacingProperty.dispose();
    this.isCorrectedProperty.dispose();
    this.countProperty.dispose();
  }
}
