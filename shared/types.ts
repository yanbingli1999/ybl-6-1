export type Orientation = 'S' | 'SE' | 'SW' | 'E' | 'W' | 'NE' | 'NW' | 'N';

export const ORIENTATION_LABELS: Record<Orientation, string> = {
  N: '正北',
  NE: '东北',
  E: '正东',
  SE: '东南',
  S: '正南',
  SW: '西南',
  W: '正西',
  NW: '西北',
};

export interface SchemeParams {
  roofArea: number;
  orientation: Orientation;
  tiltAngle: number;
  moduleEfficiency: number;
  avgSunlightHours: number;
  electricityPrice: number;
  installationCost: number;
}

export interface ValidationError {
  field: keyof SchemeParams | null;
  message: string;
}

export interface SensitivityItem {
  annualRevenue: number;
  paybackYears: number;
  delta: number;
}

export interface SensitivityResult {
  efficiencyP10: SensitivityItem;
  efficiencyM10: SensitivityItem;
  sunlightP10: SensitivityItem;
  sunlightM10: SensitivityItem;
  priceP10: SensitivityItem;
  priceM10: SensitivityItem;
}

export interface RevenuePoint {
  year: number;
  cumulative: number;
  cost: number;
}

export interface CalculationResult {
  annualGeneration: number;
  annualRevenue: number;
  paybackYears: number;
  netProfit25Years: number;
  co2Reduction: number;
  revenueCurve: RevenuePoint[];
  sensitivity: SensitivityResult;
}

export interface SolarScheme {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  params: SchemeParams;
  result: CalculationResult | null;
}

export interface CalculateHistoryItem {
  schemeId: string;
  timestamp: number;
  paramsSnapshot: SchemeParams;
}

export interface SolarDataFile {
  version: string;
  lastUpdated: number;
  lastActiveSchemeId: string | null;
  schemes: SolarScheme[];
  defaultParams: Partial<SchemeParams>;
  calculateHistory: CalculateHistoryItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export interface CreateSchemeRequest {
  name: string;
  params?: Partial<SchemeParams>;
}

export interface UpdateSchemeRequest {
  name?: string;
  params?: Partial<SchemeParams>;
  result?: CalculationResult;
}

export const DEFAULT_PARAMS: SchemeParams = {
  roofArea: 60,
  orientation: 'S',
  tiltAngle: 30,
  moduleEfficiency: 21,
  avgSunlightHours: 4.0,
  electricityPrice: 0.56,
  installationCost: 36000,
};
