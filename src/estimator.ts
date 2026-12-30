export interface EstimatorInput {
  readonly kmPerMonth: number;
  readonly kmPerGallon: number;
  readonly gasolinePrice: number;
  readonly glpPrice: number;
  readonly extraGlpPercent: number;
  readonly conversionCost: number;
}

export interface EstimatorInvalidResult {
  readonly status: "invalid";
}

export interface EstimatorNoSavingsResult {
  readonly status: "no-savings";
  readonly gasolineGallons: number;
  readonly glpGallons: number;
  readonly gasolineCost: number;
  readonly glpCost: number;
  readonly monthlySavings: number;
  readonly yearlySavings: number;
}

export interface EstimatorSavingsResult {
  readonly status: "savings";
  readonly gasolineGallons: number;
  readonly glpGallons: number;
  readonly gasolineCost: number;
  readonly glpCost: number;
  readonly monthlySavings: number;
  readonly yearlySavings: number;
  readonly paybackMonths: number | null;
}

export type EstimatorResult =
  | EstimatorInvalidResult
  | EstimatorNoSavingsResult
  | EstimatorSavingsResult;

function isPositiveFinite(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function isNonNegativeFinite(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

export function calculateSavings(input: EstimatorInput): EstimatorResult {
  if (
    !isPositiveFinite(input.kmPerMonth) ||
    !isPositiveFinite(input.kmPerGallon) ||
    !isPositiveFinite(input.gasolinePrice) ||
    !isPositiveFinite(input.glpPrice) ||
    !isNonNegativeFinite(input.extraGlpPercent) ||
    !isNonNegativeFinite(input.conversionCost)
  ) {
    return { status: "invalid" };
  }

  const gasolineGallons = input.kmPerMonth / input.kmPerGallon;
  const glpGallons = gasolineGallons * (1 + input.extraGlpPercent / 100);
  const gasolineCost = gasolineGallons * input.gasolinePrice;
  const glpCost = glpGallons * input.glpPrice;
  const monthlySavings = gasolineCost - glpCost;
  const yearlySavings = monthlySavings * 12;

  if (monthlySavings <= 0) {
    return {
      status: "no-savings",
      gasolineGallons,
      glpGallons,
      gasolineCost,
      glpCost,
      monthlySavings,
      yearlySavings,
    };
  }

  const paybackMonths =
    input.conversionCost > 0 ? input.conversionCost / monthlySavings : null;

  return {
    status: "savings",
    gasolineGallons,
    glpGallons,
    gasolineCost,
    glpCost,
    monthlySavings,
    yearlySavings,
    paybackMonths,
  };
}
