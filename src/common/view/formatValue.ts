/**
 * formatValue.ts
 *
 * Numbers with their units, for text that is put together from several strings.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";

/** Shown in place of a number that is not known yet. */
export const NOT_YET = "\u2013";

export function formatValue(pattern: string, value: number, decimalPlaces: number): string {
  return StringUtils.fillIn(pattern, { value: toFixed(value, decimalPlaces) });
}

/** The number with its unit, or a dash while it is null. */
export function createValueProperty(
  pattern: TReadOnlyProperty<string>,
  valueProperty: TReadOnlyProperty<number | null>,
  decimalPlaces: number,
): TReadOnlyProperty<string> {
  return new DerivedProperty([pattern, valueProperty], (text, value) =>
    value === null ? NOT_YET : formatValue(text, value, decimalPlaces),
  );
}
