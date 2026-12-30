import { describe, expect, it } from "vitest";
import { calculateSavings } from "./estimator.ts";
import { formatDop, formatMonths } from "./format.ts";

const defaultInput = {
  kmPerMonth: 2000,
  kmPerGallon: 35,
  gasolinePrice: 317.5,
  glpPrice: 135.2,
  extraGlpPercent: 15,
  conversionCost: 45000,
};

describe("calculateSavings", () => {
  it("computes the default Dominican gallon example accurately", () => {
    const result = calculateSavings(defaultInput);
    expect(result.status).toBe("savings");
    if (result.status !== "savings") {
      return;
    }

    expect(result.gasolineGallons).toBeCloseTo(2000 / 35, 10);
    expect(result.glpGallons).toBeCloseTo((2000 / 35) * 1.15, 10);
    expect(Math.round(result.gasolineCost)).toBe(18143);
    expect(Math.round(result.glpCost)).toBe(8885);
    expect(Math.round(result.monthlySavings)).toBe(9258);
    expect(Math.round(result.yearlySavings)).toBe(111099);
    expect(result.paybackMonths).not.toBeNull();
    expect(formatDop(result.gasolineCost)).toBe("RD$ 18,143");
    expect(formatDop(result.glpCost)).toBe("RD$ 8,885");
    expect(formatDop(result.monthlySavings)).toBe("RD$ 9,258");
    expect(formatDop(result.yearlySavings)).toBe("RD$ 111,099");
    expect(formatMonths(result.paybackMonths ?? 0)).toBe("4.9 meses");
  });

  it("allows zero extra GLP consumption", () => {
    const result = calculateSavings({ ...defaultInput, extraGlpPercent: 0 });
    expect(result.status).toBe("savings");
    if (result.status !== "savings") {
      return;
    }

    expect(result.glpGallons).toBeCloseTo(result.gasolineGallons, 10);
    expect(result.monthlySavings).toBeGreaterThan(10000);
  });

  it("returns null payback when conversion cost is zero", () => {
    const result = calculateSavings({ ...defaultInput, conversionCost: 0 });
    expect(result.status).toBe("savings");
    if (result.status !== "savings") {
      return;
    }

    expect(result.paybackMonths).toBeNull();
  });

  it("returns no-savings and still reports both costs when GLP is not cheaper", () => {
    const result = calculateSavings({
      ...defaultInput,
      gasolinePrice: 150,
      glpPrice: 160,
      extraGlpPercent: 15,
    });
    expect(result.status).toBe("no-savings");
    if (result.status !== "no-savings") {
      return;
    }

    expect(result.gasolineCost).toBeGreaterThan(0);
    expect(result.glpCost).toBeGreaterThan(result.gasolineCost);
    expect(result.monthlySavings).toBeLessThan(0);
    expect(result.yearlySavings).toBeLessThan(0);
  });

  it("returns no-savings when monthly savings equals zero", () => {
    const result = calculateSavings({
      ...defaultInput,
      gasolinePrice: 200,
      glpPrice: 200,
      extraGlpPercent: 0,
    });
    expect(result.status).toBe("no-savings");
    if (result.status !== "no-savings") {
      return;
    }

    expect(result.monthlySavings).toBe(0);
    expect(result.yearlySavings).toBe(0);
  });

  it("returns invalid for zero, negative, or non-finite required inputs", () => {
    expect(calculateSavings({ ...defaultInput, kmPerMonth: 0 }).status).toBe(
      "invalid",
    );
    expect(calculateSavings({ ...defaultInput, kmPerMonth: -500 }).status).toBe(
      "invalid",
    );
    expect(
      calculateSavings({ ...defaultInput, kmPerMonth: Number.NaN }).status,
    ).toBe("invalid");
    expect(calculateSavings({ ...defaultInput, kmPerGallon: 0 }).status).toBe(
      "invalid",
    );
    expect(
      calculateSavings({ ...defaultInput, gasolinePrice: -10 }).status,
    ).toBe("invalid");
    expect(
      calculateSavings({ ...defaultInput, glpPrice: Number.POSITIVE_INFINITY })
        .status,
    ).toBe("invalid");
  });

  it("returns invalid for negative or non-finite optional-zero inputs", () => {
    expect(
      calculateSavings({ ...defaultInput, extraGlpPercent: -1 }).status,
    ).toBe("invalid");
    expect(
      calculateSavings({ ...defaultInput, extraGlpPercent: Number.NaN }).status,
    ).toBe("invalid");
    expect(
      calculateSavings({ ...defaultInput, conversionCost: -1000 }).status,
    ).toBe("invalid");
    expect(
      calculateSavings({
        ...defaultInput,
        conversionCost: Number.POSITIVE_INFINITY,
      }).status,
    ).toBe("invalid");
  });

  it("handles large values without overflowing", () => {
    const result = calculateSavings({
      kmPerMonth: 100000,
      kmPerGallon: 12,
      gasolinePrice: 350,
      glpPrice: 140,
      extraGlpPercent: 20,
      conversionCost: 250000,
    });
    expect(result.status).toBe("savings");
    if (result.status !== "savings") {
      return;
    }

    expect(Number.isFinite(result.monthlySavings)).toBe(true);
    expect(Number.isFinite(result.yearlySavings)).toBe(true);
    expect(result.paybackMonths).not.toBeNull();
    expect(Number.isFinite(result.paybackMonths)).toBe(true);
  });
});
