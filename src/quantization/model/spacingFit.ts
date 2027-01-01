/**
 * spacingFit.ts
 *
 * How well a set of charges matches whole multiples of one spacing.
 */

import { roundSymmetric } from "scenerystack/dot";
import {
  LARGEST_SPACING_TOLERANCE,
  MISS_FRACTION,
  MISS_THRESHOLD,
  SPACING_RANGE,
  SPACING_STEP,
} from "../../MillikanOilDropConstants.js";
import type { MeasuredCharge } from "./dropMeasurements.js";

/** The multiple of the spacing nearest to a charge. Zero does not count: these drops are charged. */
export function nearestMultiple(charge: number, spacing: number): number {
  return Math.max(1, roundSymmetric(charge / spacing));
}

/** Distance above the nearest line (10⁻¹⁹ C). */
export function offsetFromLine(charge: number, spacing: number): number {
  return charge - nearestMultiple(charge, spacing) * spacing;
}

export function isMiss({ charge, uncertainty }: MeasuredCharge, spacing: number): boolean {
  return Math.abs(offsetFromLine(charge, spacing)) > MISS_THRESHOLD * uncertainty;
}

export function countMisses(charges: readonly MeasuredCharge[], spacing: number): number {
  return charges.filter((charge) => isMiss(charge, spacing)).length;
}

function fits(charges: readonly MeasuredCharge[], spacing: number): boolean {
  return countMisses(charges, spacing) <= MISS_FRACTION * charges.length;
}

/** Whether a noticeably larger spacing fits too. Any spacing can be divided and still fit. */
function hasLargerFit(charges: readonly MeasuredCharge[], spacing: number): boolean {
  for (let larger = SPACING_RANGE.max; larger * LARGEST_SPACING_TOLERANCE > spacing; larger -= SPACING_STEP) {
    if (fits(charges, larger)) {
      return true;
    }
  }
  return false;
}

export type SpacingFit = "misses" | "tooSmall" | "fits";

export function judgeSpacing(charges: readonly MeasuredCharge[], spacing: number): SpacingFit {
  if (!fits(charges, spacing)) {
    return "misses";
  }
  return hasLargerFit(charges, spacing) ? "tooSmall" : "fits";
}
