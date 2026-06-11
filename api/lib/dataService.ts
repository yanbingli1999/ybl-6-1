import {
  readDataFile,
  writeDataFile,
  findSchemeIndex,
  findScheme,
  addHistory,
} from './fileRepository.js';
import { generateId } from './idGenerator.js';
import type {
  SolarScheme,
  SolarDataFile,
  CreateSchemeRequest,
  UpdateSchemeRequest,
  SchemeParams,
  CalculationResult,
} from '../../shared/types.js';
import { DEFAULT_PARAMS } from '../../shared/types.js';
import { calculateFullResult, validateParams } from '../../shared/calculator.js';

function mergeParams(partial?: Partial<SchemeParams>): SchemeParams {
  return { ...DEFAULT_PARAMS, ...(partial ?? {}) };
}

export async function getAllSchemes(): Promise<SolarDataFile> {
  return await readDataFile();
}

export async function getSchemesList(): Promise<SolarScheme[]> {
  const data = await readDataFile();
  return data.schemes;
}

export async function getSchemeById(id: string): Promise<SolarScheme | null> {
  const data = await readDataFile();
  return findScheme(data, id) ?? null;
}

export async function createScheme(
  request: CreateSchemeRequest,
): Promise<SolarScheme> {
  const data = await readDataFile();
  const now = Date.now();

  const params = mergeParams(request.params);
  const validationErrors = validateParams(params, DEFAULT_PARAMS);
  if (validationErrors.length > 0) {
    throw new Error(`参数校验失败: ${validationErrors.map((e) => e.message).join('; ')}`);
  }

  let result: CalculationResult | null = null;
  try {
    result = calculateFullResult(params);
  } catch {
    result = null;
  }

  const scheme: SolarScheme = {
    id: generateId(),
    name: request.name?.trim() || `方案 ${data.schemes.length + 1}`,
    createdAt: now,
    updatedAt: now,
    params,
    result,
  };

  data.schemes.unshift(scheme);
  data.lastActiveSchemeId = scheme.id;
  await addHistory(data, scheme.id, params);
  await writeDataFile(data);

  return scheme;
}

export async function updateScheme(
  id: string,
  request: UpdateSchemeRequest,
): Promise<SolarScheme | null> {
  const data = await readDataFile();
  const index = findSchemeIndex(data, id);
  if (index === -1) return null;

  const existing = data.schemes[index];
  const now = Date.now();

  let params = existing.params;
  if (request.params) {
    params = { ...existing.params, ...request.params };
    const validationErrors = validateParams(params, DEFAULT_PARAMS);
    if (validationErrors.length > 0) {
      throw new Error(`参数校验失败: ${validationErrors.map((e) => e.message).join('; ')}`);
    }
  }

  let result: CalculationResult | null = request.result ?? existing.result;
  if (request.params) {
    try {
      result = calculateFullResult(params);
    } catch {
      result = existing.result;
    }
  }

  const updated: SolarScheme = {
    ...existing,
    name: request.name?.trim() ?? existing.name,
    params,
    result,
    updatedAt: now,
  };

  data.schemes[index] = updated;
  if (request.params) {
    await addHistory(data, id, params);
  }
  await writeDataFile(data);

  return updated;
}

export async function deleteScheme(id: string): Promise<boolean> {
  const data = await readDataFile();
  const index = findSchemeIndex(data, id);
  if (index === -1) return false;

  data.schemes.splice(index, 1);
  if (data.lastActiveSchemeId === id) {
    data.lastActiveSchemeId = data.schemes.length > 0 ? data.schemes[0].id : null;
  }
  await writeDataFile(data);
  return true;
}

export async function getDefaultParams(): Promise<Partial<SchemeParams>> {
  const data = await readDataFile();
  return data.defaultParams;
}

export async function updateDefaultParams(
  params: Partial<SchemeParams>,
): Promise<Partial<SchemeParams>> {
  const data = await readDataFile();
  const merged = { ...data.defaultParams, ...params };
  const validationErrors = validateParams(merged, DEFAULT_PARAMS);
  if (validationErrors.length > 0) {
    throw new Error(`参数校验失败: ${validationErrors.map((e) => e.message).join('; ')}`);
  }
  data.defaultParams = merged;
  await writeDataFile(data);
  return data.defaultParams;
}

export async function getFullData(): Promise<SolarDataFile> {
  return await readDataFile();
}

export async function replaceFullData(data: SolarDataFile): Promise<SolarDataFile> {
  if (!data || typeof data !== 'object') {
    throw new Error('无效的数据格式');
  }
  if (!Array.isArray(data.schemes)) data.schemes = [];
  if (!data.defaultParams) data.defaultParams = { ...DEFAULT_PARAMS };
  if (!Array.isArray(data.calculateHistory)) data.calculateHistory = [];
  if (!data.version) data.version = '1.0';

  await writeDataFile(data);
  return data;
}

export async function setLastActiveScheme(id: string | null): Promise<void> {
  const data = await readDataFile();
  if (id === null) {
    data.lastActiveSchemeId = null;
  } else {
    const exists = findScheme(data, id);
    if (exists) {
      data.lastActiveSchemeId = id;
    }
  }
  await writeDataFile(data);
}
