/**
 * dropMeasurements.ts
 *
 * Simulated measurements of many drops: how fast each falls and which voltage holds it
 * still, with random errors, and the charge that follows.
 */

import {
  chargeFromHovering,
  hoverVoltageOf,
  netWeightOf,
  radiusFromSpeed,
  terminalVelocityOf,
} from "../../common/model/dropPhysics.js";
import { SeededRandom } from "../../common/model/SeededRandom.js";
import {
  ELEMENTARY_CHARGE,
  HOVER_VOLTAGE_RANGE,
  MAX_ELEMENTARY_CHARGES,
  SPEED_ERROR,
  VOLTAGE_ERROR,
} from "../../MillikanOilDropConstants.js";

/** What the instruments say about one drop. */
type DropReading = {
  /** mm/s, without a field */
  readonly fallSpeed: number;
  /** V */
  readonly hoverVoltage: number;
};

export type MeasuredCharge = {
  /** 10⁻¹⁹ C */
  readonly charge: number;
  /** Standard deviation (10⁻¹⁹ C) */
  readonly uncertainty: number;
};

export function createDropReadings(seed: number, count: number): DropReading[] {
  const random = new SeededRandom(seed);
  return Array.from({ length: count }, () => {
    const charge = Math.ceil(random.nextUniform() * MAX_ELEMENTARY_CHARGES) * ELEMENTARY_CHARGE;
    const voltage = HOVER_VOLTAGE_RANGE.expandNormalizedValue(random.nextUniform());
    // The drop that this voltage holds: its weight is proportional to the cube of its radius.
    const radius = Math.cbrt(voltage / hoverVoltageOf(1, charge));
    return {
      fallSpeed: terminalVelocityOf(radius) * (1 + SPEED_ERROR * random.nextGaussian()),
      hoverVoltage: voltage * (1 + VOLTAGE_ERROR * random.nextGaussian()),
    };
  });
}

/** @param isCorrected - whether to allow for the reduced drag on small drops */
export function chargeFromReading({ fallSpeed, hoverVoltage }: DropReading, isCorrected: boolean): MeasuredCharge {
  const radiusAt = (speed: number) => (isCorrected ? radiusFromSpeed(speed) : radiusFromSpeed(speed, 0));
  const radius = radiusAt(fallSpeed);
  const charge = chargeFromHovering(radius, hoverVoltage);
  const speedPart = netWeightOf(radiusAt(fallSpeed * (1 + SPEED_ERROR))) / netWeightOf(radius) - 1;
  return { charge, uncertainty: charge * Math.hypot(speedPart, VOLTAGE_ERROR) };
}
