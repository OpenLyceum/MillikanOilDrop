import { beforeEach, describe, expect, it } from "vitest";
import { DROP_COUNT, ELEMENTARY_CHARGE, MIN_DROPS_TO_CHECK } from "../../../src/MillikanOilDropConstants.js";
import { chargeFromReading, createDropReadings } from "../../../src/quantization/model/dropMeasurements.js";
import { QuantizationModel } from "../../../src/quantization/model/QuantizationModel.js";
import { countMisses, judgeSpacing } from "../../../src/quantization/model/spacingFit.js";

describe("QuantizationModel", () => {
  let model: QuantizationModel;
  beforeEach(() => {
    model = new QuantizationModel();
    model.measureBatch();
    model.measureBatch();
  });

  const judge = (spacing: number) => {
    model.spacingProperty.value = spacing;
    model.checkSpacing();
    const feedback = model.feedbackProperty.value;
    return feedback?.kind === "check" ? feedback.fit : null;
  };

  it("accepts the elementary charge, and no multiple or fraction of it, for any number of drops", () => {
    expect(model.countProperty.value).toBe(MIN_DROPS_TO_CHECK);
    for (let count = MIN_DROPS_TO_CHECK; count <= DROP_COUNT; count++) {
      model.countProperty.value = count;
      expect(judge(ELEMENTARY_CHARGE), `${count} drops`).toBe("fits");
      expect(judge(ELEMENTARY_CHARGE / 2), `${count} drops`).toBe("tooSmall");
      expect(judge(ELEMENTARY_CHARGE / 3), `${count} drops`).toBe("tooSmall");
      expect(judge(ELEMENTARY_CHARGE * 2), `${count} drops`).toBe("misses");
      expect(judge(1.9), `${count} drops`).toBe("misses");
    }
  });

  it("accepts only spacings near the elementary charge", () => {
    const accepted: number[] = [];
    for (let i = 50; i <= 400; i++) {
      if (judge(i / 100) === "fits") {
        accepted.push(i / 100);
      }
    }
    expect(accepted.length).toBeGreaterThan(2);
    expect(Math.min(...accepted)).toBeGreaterThan(1.54);
    expect(Math.max(...accepted)).toBeLessThan(1.67);
  });

  it("scatters more without the correction for small drops", () => {
    model.countProperty.value = DROP_COUNT;
    expect(countMisses(model.chargesProperty.value, ELEMENTARY_CHARGE)).toBeLessThanOrEqual(3);
    model.isCorrectedProperty.value = false;
    expect(countMisses(model.chargesProperty.value, ELEMENTARY_CHARGE)).toBeGreaterThan(10);
    expect(judge(ELEMENTARY_CHARGE)).toBe("uncorrected");
  });

  it("has errors of the stated size", () => {
    const pulls = createDropReadings(7, 4000).map((reading) => {
      const { charge, uncertainty } = chargeFromReading(reading, true);
      return (charge - Math.round(charge / ELEMENTARY_CHARGE) * ELEMENTARY_CHARGE) / uncertainty;
    });
    const rms = Math.sqrt(pulls.reduce((sum, pull) => sum + pull ** 2, 0) / pulls.length);
    expect(rms).toBeGreaterThan(0.95);
    expect(rms).toBeLessThan(1.05);
  });

  it("does not depend on a lucky seed", () => {
    let fits = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const charges = createDropReadings(seed, 20).map((reading) => chargeFromReading(reading, true));
      fits += judgeSpacing(charges, ELEMENTARY_CHARGE) === "fits" ? 1 : 0;
    }
    expect(fits).toBeGreaterThan(180);
  });

  it("tests one new drop at a time until they run out", () => {
    model.spacingProperty.value = ELEMENTARY_CHARGE;
    let agreements = 0;
    while (model.canTestProperty.value) {
      model.testOnNewDrop();
      const feedback = model.feedbackProperty.value;
      agreements += feedback?.kind === "test" && feedback.agrees && feedback.isMeaningful ? 1 : 0;
    }
    expect(model.countProperty.value).toBe(DROP_COUNT);
    expect(agreements).toBeGreaterThanOrEqual(18);
    expect(model.canMeasureProperty.value).toBe(false);
    model.spacingProperty.value = 2;
    expect(model.feedbackProperty.value).toBeNull();
  });
});
