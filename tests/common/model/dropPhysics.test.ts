import { describe, expect, it } from "vitest";
import {
  chargeFromHovering,
  dragOn,
  hoverVoltageOf,
  netWeightOf,
  radiusFromSpeed,
  terminalVelocityOf,
} from "../../../src/common/model/dropPhysics.js";

describe("dropPhysics", () => {
  it("matches the forces worked out in SI units", () => {
    const radius = 1.2e-6;
    const weight = (4 / 3) * Math.PI * radius ** 3 * 873.8 * 9.81;
    expect(netWeightOf(1.2) * 1e-15).toBeCloseTo(weight, 20);
    const stokes = 6 * Math.PI * 1.82e-5 * radius * 1e-4;
    expect((dragOn(1.2, 0.1, 0) * 1e-15) / stokes).toBeCloseTo(1, 10);
    const slip = 1 + 8.2e-3 / (101325 * radius);
    expect(dragOn(1.2, 0.1, 0) / dragOn(1.2, 0.1)).toBeCloseTo(slip, 4);
    expect(hoverVoltageOf(1.2, 4.806)).toBeCloseTo((weight * 5e-3) / 4.806e-19, 6);
  });

  it("balances drag and weight at the terminal speed", () => {
    expect(dragOn(0.9, terminalVelocityOf(0.9))).toBeCloseTo(netWeightOf(0.9), 10);
  });

  it("recovers the radius and the charge from a fall and a hover", () => {
    for (const [radius, charge] of [
      [0.5, 1.602],
      [1, 8.01],
      [1.5, 11.214],
    ] as const) {
      const measuredRadius = radiusFromSpeed(terminalVelocityOf(radius));
      expect(measuredRadius).toBeCloseTo(radius, 10);
      expect(chargeFromHovering(measuredRadius, hoverVoltageOf(radius, charge))).toBeCloseTo(charge, 10);
    }
  });

  it("holds a charge still only with the right sign of the voltage", () => {
    const voltage = hoverVoltageOf(1, 8.01);
    expect(terminalVelocityOf(1, 8.01, -voltage)).toBeCloseTo(0, 12);
    expect(terminalVelocityOf(1, -8.01, voltage)).toBeCloseTo(0, 12);
    expect(terminalVelocityOf(1, 8.01, voltage)).toBeCloseTo(2 * terminalVelocityOf(1), 12);
  });
});
