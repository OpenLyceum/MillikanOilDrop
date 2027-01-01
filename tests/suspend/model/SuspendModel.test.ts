import { beforeEach, describe, expect, it } from "vitest";
import { hoverVoltageOf } from "../../../src/common/model/dropPhysics.js";
import { PLATE_GAP, SUSPEND_START_DEPTH, VOLTAGE_RANGE } from "../../../src/MillikanOilDropConstants.js";
import { CHARGED_DROPS, SuspendModel } from "../../../src/suspend/model/SuspendModel.js";

describe("SuspendModel", () => {
  let model: SuspendModel;
  beforeEach(() => {
    model = new SuspendModel();
  });

  it("can hold every drop with a whole number of volts, and finds its charge", () => {
    for (const { radius, charge } of CHARGED_DROPS) {
      const voltage = hoverVoltageOf(radius, Math.abs(charge));
      expect(VOLTAGE_RANGE.contains(voltage)).toBe(true);
      model.voltageSizeProperty.value = Math.round(voltage);
      model.topPlateProperty.value = charge > 0 ? "negative" : "positive";
      model.signChoiceProperty.value = charge > 0 ? "positive" : "negative";
      model.check();
      expect(model.verdictProperty.value).toBe("correct");
      expect(Math.abs((model.resultsProperty.value.at(-1)?.size ?? 0) / Math.abs(charge) - 1)).toBeLessThan(0.016);
      model.nextDrop();
    }
    expect(model.resultsProperty.value).toHaveLength(CHARGED_DROPS.length);
  });

  it("explains what is wrong", () => {
    model.check();
    expect(model.verdictProperty.value).toBe("noVoltage");
    model.voltageSizeProperty.value = 224;
    model.check();
    expect(model.verdictProperty.value).toBe("falling");
    model.topPlateProperty.value = "negative";
    expect(model.verdictProperty.value).toBeNull();
    model.check();
    expect(model.verdictProperty.value).toBe("wrongSign");
    model.voltageSizeProperty.value = 300;
    model.check();
    expect(model.verdictProperty.value).toBe("rising");
    expect(model.resultsProperty.value).toHaveLength(0);
  });

  it("moves the same distance whatever the frame rate", () => {
    const other = new SuspendModel();
    model.advance(4);
    for (let i = 0; i < 400; i++) {
      other.advance(0.01);
    }
    expect(model.depthProperty.value).toBeGreaterThan(SUSPEND_START_DEPTH);
    expect(other.depthProperty.value).toBeCloseTo(model.depthProperty.value, 9);
  });

  it("rests on a plate until the field pulls it off", () => {
    model.advance(1000);
    expect(model.depthProperty.value).toBe(PLATE_GAP);
    expect(model.isAtPlateProperty.value).toBe(true);
    model.topPlateProperty.value = "negative";
    model.voltageSizeProperty.value = 500;
    expect(model.isAtPlateProperty.value).toBe(false);
    model.advance(1000);
    expect(model.depthProperty.value).toBe(0);
    expect(model.isAtPlateProperty.value).toBe(true);
  });
});
