/**
 * dropPhysics.ts
 *
 * Forces on an oil drop in air, and what follows from them. Lengths across the chamber
 * are in mm, radii in µm, forces in fN, speeds in mm/s and charges in 10⁻¹⁹ C.
 *
 * A drop this small reaches its terminal speed within microseconds, so its velocity
 * always balances the forces and there is no acceleration to integrate.
 */

import { AIR_VISCOSITY, DENSITY_DIFFERENCE, GRAVITY, PLATE_GAP, SLIP_LENGTH } from "../../MillikanOilDropConstants.js";

/** Weight less buoyancy of a drop with a radius of 1 µm (fN): 10⁻¹⁸ m³ is 10⁻³ fN per N/m³. */
const UNIT_NET_WEIGHT = (4 / 3) * Math.PI * DENSITY_DIFFERENCE * GRAVITY * 1e-3;

/** Stokes drag on a drop with a radius of 1 µm at 1 mm/s (fN). */
const UNIT_DRAG = 6 * Math.PI * AIR_VISCOSITY * 1e6;

/** Force on 10⁻¹⁹ C in the field of 1 V across the gap (fN). */
const UNIT_ELECTRIC_FORCE = 1e-19 / (PLATE_GAP * 1e-3) / 1e-15;

/** Weight less buoyancy (fN). */
export function netWeightOf(radius: number): number {
  return UNIT_NET_WEIGHT * radius ** 3;
}

/** Drag (fN), which is smaller than Stokes's law says because a small drop slips between air molecules. */
export function dragOn(radius: number, speed: number, slipLength = SLIP_LENGTH): number {
  return (UNIT_DRAG * radius * speed) / (1 + slipLength / radius);
}

/** Force that pushes a charge down (fN). The voltage is positive when the top plate is. */
export function electricForceOn(charge: number, voltage: number): number {
  return UNIT_ELECTRIC_FORCE * charge * voltage;
}

/** Downward velocity at which drag balances the other forces (mm/s). */
export function terminalVelocityOf(radius: number, charge = 0, voltage = 0): number {
  return (netWeightOf(radius) + electricForceOn(charge, voltage)) / dragOn(radius, 1);
}

/** Radius of the drop that falls at this speed without a field (µm). */
export function radiusFromSpeed(speed: number, slipLength = SLIP_LENGTH): number {
  // Weight = drag is a quadratic in the radius: k (a² + slip · a) = speed.
  const k = UNIT_NET_WEIGHT / UNIT_DRAG;
  return -slipLength / 2 + Math.sqrt((slipLength / 2) ** 2 + speed / k);
}

/** Size of the charge on a drop that hovers at this voltage (10⁻¹⁹ C). */
export function chargeFromHovering(radius: number, voltage: number): number {
  return netWeightOf(radius) / electricForceOn(1, voltage);
}

/** Voltage at which a drop hovers (V). */
export function hoverVoltageOf(radius: number, charge: number): number {
  return netWeightOf(radius) / electricForceOn(1, charge);
}
