import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SolarDataFile, SolarScheme, CalculateHistoryItem } from '../../shared/types.js';
import { DEFAULT_PARAMS } from '../../shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'solar-data.json');
const TEMP_FILE = path.join(DATA_DIR, 'solar-data.tmp.json');

export function getInitialData(): SolarDataFile {
  return {
    version: '1.0',
    lastUpdated: Date.now(),
    lastActiveSchemeId: null,
    schemes: [],
    defaultParams: { ...DEFAULT_PARAMS },
    calculateHistory: [],
  };
}

export async function ensureDataDir(): Promise<void> {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

export async function readDataFile(): Promise<SolarDataFile> {
  await ensureDataDir();

  try {
    await fs.access(DATA_FILE);
  } catch {
    const initial = getInitialData();
    await writeDataFile(initial);
    return initial;
  }

  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as SolarDataFile;

    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid data format');
    }
    if (!parsed.version) parsed.version = '1.0';
    if (!parsed.schemes) parsed.schemes = [];
    if (!parsed.defaultParams) parsed.defaultParams = { ...DEFAULT_PARAMS };
    if (!parsed.calculateHistory) parsed.calculateHistory = [];
    if (parsed.lastUpdated === undefined) parsed.lastUpdated = Date.now();

    return parsed;
  } catch (err) {
    const backupPath = path.join(
      DATA_DIR,
      `solar-data-corrupt-${Date.now()}.bak.json`,
    );
    try {
      await fs.rename(DATA_FILE, backupPath);
    } catch {
      // ignore
    }
    const initial = getInitialData();
    await writeDataFile(initial);
    return initial;
  }
}

export async function writeDataFile(data: SolarDataFile): Promise<void> {
  await ensureDataDir();
  data.lastUpdated = Date.now();
  const json = JSON.stringify(data, null, 2);

  await fs.writeFile(TEMP_FILE, json, 'utf-8');
  await fs.rename(TEMP_FILE, DATA_FILE);
}

export async function addHistory(
  data: SolarDataFile,
  schemeId: string,
  paramsSnapshot: SolarScheme['params'],
): Promise<void> {
  const item: CalculateHistoryItem = {
    schemeId,
    timestamp: Date.now(),
    paramsSnapshot,
  };
  data.calculateHistory.unshift(item);
  if (data.calculateHistory.length > 100) {
    data.calculateHistory = data.calculateHistory.slice(0, 100);
  }
}

export function findSchemeIndex(
  data: SolarDataFile,
  schemeId: string,
): number {
  return data.schemes.findIndex((s) => s.id === schemeId);
}

export function findScheme(
  data: SolarDataFile,
  schemeId: string,
): SolarScheme | undefined {
  return data.schemes.find((s) => s.id === schemeId);
}
