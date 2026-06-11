import type {
  SchemeParams,
  Orientation,
  CalculationResult,
  SensitivityResult,
  RevenuePoint,
  ValidationError,
} from './types';
import { DEFAULT_PARAMS } from './types';

const SYSTEM_LOSS_FACTOR = 0.82;
const ANNUAL_DECAY_RATE = 0.015;
const LIFESPAN_YEARS = 25;
const CO2_PER_KWH = 0.000785;

const ORIENTATION_COEFFICIENTS: Record<Orientation, number> = {
  S: 1.0,
  SE: 0.92,
  SW: 0.92,
  E: 0.8,
  W: 0.8,
  NE: 0.72,
  NW: 0.72,
  N: 0.6,
};

const BEST_TILT_LATITUDE_OFFSET = 5;
const DEFAULT_LATITUDE = 35;

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function getOrientationCoefficient(orientation: Orientation): number {
  return ORIENTATION_COEFFICIENTS[orientation] ?? 0.8;
}

export function getTiltCoefficient(tiltAngle: number, latitude: number = DEFAULT_LATITUDE): number {
  const bestTilt = Math.max(0, Math.min(90, latitude - BEST_TILT_LATITUDE_OFFSET));
  const diff = Math.abs(tiltAngle - bestTilt);
  return Math.max(0.6, Math.cos(degToRad(diff)));
}

export function calculateAnnualGeneration(params: SchemeParams): number {
  const orientationCoef = getOrientationCoefficient(params.orientation);
  const tiltCoef = getTiltCoefficient(params.tiltAngle);
  const efficiencyDec = params.moduleEfficiency / 100;
  const sunHoursPerYear = params.avgSunlightHours * 365;

  const generation =
    params.roofArea *
    efficiencyDec *
    orientationCoef *
    tiltCoef *
    sunHoursPerYear *
    SYSTEM_LOSS_FACTOR;

  return Math.round(generation * 100) / 100;
}

export function calculateAnnualRevenue(
  annualGeneration: number,
  electricityPrice: number,
): number {
  return Math.round(annualGeneration * electricityPrice * 100) / 100;
}

export function calculatePaybackYears(
  installationCost: number,
  baseAnnualRevenue: number,
): number {
  if (baseAnnualRevenue <= 0) return Infinity;

  let cumulative = 0;
  let year = 0;

  while (cumulative < installationCost && year < 100) {
    year++;
    const decayFactor = Math.pow(1 - ANNUAL_DECAY_RATE, year - 1);
    cumulative += baseAnnualRevenue * decayFactor;
  }

  if (year >= 100) return Infinity;

  const prevCumulative = cumulative - baseAnnualRevenue * Math.pow(1 - ANNUAL_DECAY_RATE, year - 1);
  const remaining = installationCost - prevCumulative;
  const lastYearRevenue = baseAnnualRevenue * Math.pow(1 - ANNUAL_DECAY_RATE, year - 1);
  const fraction = lastYearRevenue > 0 ? remaining / lastYearRevenue : 0;

  return Math.round((year - 1 + fraction) * 10) / 10;
}

export function calculateRevenueCurve(
  installationCost: number,
  baseAnnualRevenue: number,
  lifespan: number = LIFESPAN_YEARS,
): RevenuePoint[] {
  const curve: RevenuePoint[] = [];
  let cumulative = 0;

  curve.push({ year: 0, cumulative: 0, cost: -installationCost });

  for (let year = 1; year <= lifespan; year++) {
    const decayFactor = Math.pow(1 - ANNUAL_DECAY_RATE, year - 1);
    cumulative += baseAnnualRevenue * decayFactor;
    curve.push({
      year,
      cumulative: Math.round(cumulative * 100) / 100,
      cost: -installationCost,
    });
  }

  return curve;
}

export function calculateNetProfit25Years(
  installationCost: number,
  baseAnnualRevenue: number,
): number {
  const curve = calculateRevenueCurve(installationCost, baseAnnualRevenue, LIFESPAN_YEARS);
  const last = curve[curve.length - 1];
  return Math.round((last.cumulative + last.cost) * 100) / 100;
}

export function calculateCO2Reduction(annualGeneration: number): number {
  return Math.round(annualGeneration * CO2_PER_KWH * 100) / 100;
}

export function calculateFullResult(params: SchemeParams): CalculationResult {
  const annualGeneration = calculateAnnualGeneration(params);
  const annualRevenue = calculateAnnualRevenue(annualGeneration, params.electricityPrice);
  const paybackYears = calculatePaybackYears(params.installationCost, annualRevenue);
  const netProfit25Years = calculateNetProfit25Years(params.installationCost, annualRevenue);
  const co2Reduction = calculateCO2Reduction(annualGeneration);
  const revenueCurve = calculateRevenueCurve(params.installationCost, annualRevenue);
  const sensitivity = calculateSensitivity(params);

  return {
    annualGeneration,
    annualRevenue,
    paybackYears,
    netProfit25Years,
    co2Reduction,
    revenueCurve,
    sensitivity,
  };
}

export function calculateSensitivity(base: SchemeParams): SensitivityResult {
  function computeForVariant(
    modify: (p: SchemeParams) => SchemeParams,
    delta: number,
  ) {
    const p = modify({ ...base });
    const gen = calculateAnnualGeneration(p);
    const rev = calculateAnnualRevenue(gen, p.electricityPrice);
    const pb = calculatePaybackYears(p.installationCost, rev);
    return { annualRevenue: rev, paybackYears: pb, delta };
  }

  return {
    efficiencyP10: computeForVariant((p) => ({ ...p, moduleEfficiency: p.moduleEfficiency * 1.1 }), 10),
    efficiencyM10: computeForVariant((p) => ({ ...p, moduleEfficiency: p.moduleEfficiency * 0.9 }), -10),
    sunlightP10: computeForVariant((p) => ({ ...p, avgSunlightHours: p.avgSunlightHours * 1.1 }), 10),
    sunlightM10: computeForVariant((p) => ({ ...p, avgSunlightHours: p.avgSunlightHours * 0.9 }), -10),
    priceP10: computeForVariant((p) => ({ ...p, electricityPrice: p.electricityPrice * 1.1 }), 10),
    priceM10: computeForVariant((p) => ({ ...p, electricityPrice: p.electricityPrice * 0.9 }), -10),
  };
}

export const VALID_ORIENTATIONS: Orientation[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

interface NumberParamRange {
  min: number;
  max: number;
  unit: string;
  step?: number;
}

type ParamRanges = Record<
  Exclude<keyof SchemeParams, 'orientation'>,
  NumberParamRange
>;

export const PARAM_RANGES: ParamRanges = {
  roofArea: { min: 5, max: 5000, unit: 'm²', step: 1 },
  tiltAngle: { min: 0, max: 90, unit: '°', step: 1 },
  moduleEfficiency: { min: 10, max: 25, unit: '%', step: 0.1 },
  avgSunlightHours: { min: 2, max: 12, unit: '小时/天', step: 0.1 },
  electricityPrice: { min: 0.1, max: 5, unit: '元/kWh', step: 0.01 },
  installationCost: { min: 1000, max: 10000000, unit: '元', step: 100 },
};

function validateNumberField(
  key: keyof SchemeParams,
  value: unknown,
  range: NumberParamRange,
  label: string,
  unit: string,
): ValidationError | null {
  if (typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
    return { field: key, message: `${label}必须是有效数字` };
  }
  if (value < range.min || value > range.max) {
    return {
      field: key,
      message: `${label}需在 ${range.min}-${range.max} ${unit} 之间`,
    };
  }
  return null;
}

export function validateParams(
  params: Partial<SchemeParams>,
  defaults: SchemeParams = DEFAULT_PARAMS,
): ValidationError[] {
  const errors: ValidationError[] = [];
  const p = { ...defaults, ...params };

  const err1 = validateNumberField('roofArea', p.roofArea, PARAM_RANGES.roofArea, '屋顶面积', '平方米');
  if (err1) errors.push(err1);

  if (p.orientation !== undefined) {
    if (!VALID_ORIENTATIONS.includes(p.orientation as Orientation)) {
      errors.push({ field: 'orientation', message: '请选择有效朝向（N/NE/E/SE/S/SW/W/NW）' });
    }
  }

  const err2 = validateNumberField('tiltAngle', p.tiltAngle, PARAM_RANGES.tiltAngle, '安装倾角', '度');
  if (err2) errors.push(err2);

  const err3 = validateNumberField('moduleEfficiency', p.moduleEfficiency, PARAM_RANGES.moduleEfficiency, '组件效率', '%');
  if (err3) errors.push(err3);

  const err4 = validateNumberField('avgSunlightHours', p.avgSunlightHours, PARAM_RANGES.avgSunlightHours, '日均有效日照', '小时');
  if (err4) errors.push(err4);

  const err5 = validateNumberField('electricityPrice', p.electricityPrice, PARAM_RANGES.electricityPrice, '上网电价', '元/kWh');
  if (err5) errors.push(err5);

  const err6 = validateNumberField('installationCost', p.installationCost, PARAM_RANGES.installationCost, '系统安装成本', '元');
  if (err6) errors.push(err6);

  return errors;
}
