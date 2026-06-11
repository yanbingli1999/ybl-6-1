import { create } from 'zustand';
import type {
  SolarScheme,
  SolarDataFile,
  SchemeParams,
  CreateSchemeRequest,
  CalculationResult,
  ValidationError,
  CalculateHistoryItem,
} from '../../shared/types';
import { DEFAULT_PARAMS } from '../../shared/types';
import { solarApi } from '../utils/apiClient';
import { calculateFullResult, validateParams } from '../../shared/calculator';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface SolarState {
  schemes: SolarScheme[];
  activeSchemeId: string | null;
  defaultParams: Partial<SchemeParams>;
  compareSchemeIds: string[];
  calculateHistory: CalculateHistoryItem[];
  sidebarOpen: boolean;
  saveStatus: SaveStatus;
  lastError: string | null;
  initialized: boolean;

  init: () => Promise<void>;
  createScheme: (req: CreateSchemeRequest) => Promise<SolarScheme | null>;
  switchScheme: (id: string) => Promise<void>;
  updateParams: (params: Partial<SchemeParams>) => Promise<void>;
  updateName: (id: string, name: string) => Promise<void>;
  deleteScheme: (id: string) => Promise<boolean>;
  toggleCompare: (id: string) => void;
  removeFromCompare: (id: string) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  computeLocally: (params: SchemeParams) => CalculationResult;
  getValidationErrors: (params: Partial<SchemeParams>) => ValidationError[];
  saveAll: () => Promise<void>;
}

export const useSolarStore = create<SolarState>((set, get) => ({
  schemes: [],
  activeSchemeId: null,
  defaultParams: { ...DEFAULT_PARAMS },
  compareSchemeIds: [],
  calculateHistory: [],
  sidebarOpen: true,
  saveStatus: 'idle',
  lastError: null,
  initialized: false,

  init: async () => {
    try {
      const res = await solarApi.getAllData();
      if (res.success && res.data) {
        const data = res.data as SolarDataFile;
        set({
          schemes: data.schemes ?? [],
          activeSchemeId: data.lastActiveSchemeId,
          defaultParams: data.defaultParams ?? { ...DEFAULT_PARAMS },
          calculateHistory: data.calculateHistory ?? [],
          initialized: true,
          lastError: null,
        });

        const schemes = data.schemes ?? [];
        if (schemes.length > 0 && !data.lastActiveSchemeId) {
          set({ activeSchemeId: schemes[0].id });
        }
      } else {
        set({ initialized: true, lastError: res.error ?? '加载失败' });
      }
    } catch (err) {
      set({
        initialized: true,
        lastError: err instanceof Error ? err.message : '初始化失败',
      });
    }
  },

  createScheme: async (req) => {
    set({ saveStatus: 'saving' });
    try {
      const res = await solarApi.createScheme(req);
      if (res.success && res.data) {
        const scheme = res.data;
        const state = get();
        set({
          schemes: [scheme, ...state.schemes],
          activeSchemeId: scheme.id,
          saveStatus: 'saved',
          lastError: null,
        });
        setTimeout(() => get().saveStatus === 'saved' && set({ saveStatus: 'idle' }), 1500);
        return scheme;
      }
      set({ saveStatus: 'error', lastError: res.error ?? '创建失败' });
      setTimeout(() => set({ saveStatus: 'idle' }), 2000);
      return null;
    } catch (err) {
      set({
        saveStatus: 'error',
        lastError: err instanceof Error ? err.message : '创建失败',
      });
      setTimeout(() => set({ saveStatus: 'idle' }), 2000);
      return null;
    }
  },

  switchScheme: async (id) => {
    set({ activeSchemeId: id });
    try {
      await solarApi.setActiveScheme(id);
    } catch {
      // ignore error
    }
  },

  updateParams: async (params) => {
    const { activeSchemeId, schemes, calculateHistory } = get();
    if (!activeSchemeId) return;

    const schemeIndex = schemes.findIndex((s) => s.id === activeSchemeId);
    if (schemeIndex === -1) return;

    const scheme = schemes[schemeIndex];
    const mergedParams = { ...scheme.params, ...params };
    const errors = validateParams(mergedParams, DEFAULT_PARAMS);
    const result = errors.length === 0 ? calculateFullResult(mergedParams) : null;

    const updatedScheme: SolarScheme = {
      ...scheme,
      params: mergedParams,
      result,
      updatedAt: Date.now(),
    };

    const newSchemes = [...schemes];
    newSchemes[schemeIndex] = updatedScheme;
    set({ schemes: newSchemes, saveStatus: 'saving' });

    try {
      const res = await solarApi.updateScheme(activeSchemeId, {
        params: mergedParams,
        result: result ?? undefined,
      });
      if (res.success && res.data) {
        const refreshedSchemes = [...newSchemes];
        const idx = refreshedSchemes.findIndex((s) => s.id === res.data!.id);
        if (idx !== -1) refreshedSchemes[idx] = res.data;

        const historyItem: CalculateHistoryItem = {
          schemeId: activeSchemeId,
          timestamp: Date.now(),
          paramsSnapshot: { ...mergedParams },
        };
        const newHistory = [historyItem, ...calculateHistory].slice(0, 100);

        set({
          schemes: refreshedSchemes,
          calculateHistory: newHistory,
          saveStatus: 'saved',
          lastError: null,
        });
      } else {
        set({ saveStatus: 'error', lastError: res.error ?? '保存失败' });
      }
    } catch (err) {
      set({
        schemes: newSchemes,
        saveStatus: 'error',
        lastError: err instanceof Error ? err.message : '保存失败',
      });
    }
    setTimeout(() => {
      if (get().saveStatus !== 'idle') set({ saveStatus: 'idle' });
    }, 1500);
  },

  updateName: async (id, name) => {
    const { schemes } = get();
    const idx = schemes.findIndex((s) => s.id === id);
    if (idx === -1) return;

    const updated: SolarScheme = { ...schemes[idx], name, updatedAt: Date.now() };
    const newSchemes = [...schemes];
    newSchemes[idx] = updated;
    set({ schemes: newSchemes, saveStatus: 'saving' });

    try {
      const res = await solarApi.updateScheme(id, { name });
      if (res.success && res.data) {
        const refreshed = [...newSchemes];
        const i = refreshed.findIndex((s) => s.id === res.data!.id);
        if (i !== -1) refreshed[i] = res.data;
        set({ schemes: refreshed, saveStatus: 'saved', lastError: null });
      } else {
        set({ saveStatus: 'error', lastError: res.error ?? '保存失败' });
      }
    } catch (err) {
      set({ saveStatus: 'error', lastError: err instanceof Error ? err.message : '保存失败' });
    }
    setTimeout(() => {
      if (get().saveStatus !== 'idle') set({ saveStatus: 'idle' });
    }, 1500);
  },

  deleteScheme: async (id) => {
    try {
      const res = await solarApi.deleteScheme(id);
      if (res.success) {
        const { schemes, activeSchemeId, compareSchemeIds } = get();
        const newSchemes = schemes.filter((s) => s.id !== id);
        let newActive = activeSchemeId === id ? null : activeSchemeId;
        if (!newActive && newSchemes.length > 0) newActive = newSchemes[0].id;
        set({
          schemes: newSchemes,
          activeSchemeId: newActive,
          compareSchemeIds: compareSchemeIds.filter((cid) => cid !== id),
        });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  toggleCompare: (id) => {
    const { compareSchemeIds } = get();
    if (compareSchemeIds.includes(id)) {
      set({ compareSchemeIds: compareSchemeIds.filter((x) => x !== id) });
    } else if (compareSchemeIds.length < 3) {
      set({ compareSchemeIds: [...compareSchemeIds, id] });
    }
  },

  removeFromCompare: (id) => {
    const { compareSchemeIds } = get();
    set({ compareSchemeIds: compareSchemeIds.filter((x) => x !== id) });
  },

  toggleSidebar: () => {
    set((s) => ({ sidebarOpen: !s.sidebarOpen }));
  },

  setSidebarOpen: (open) => {
    set({ sidebarOpen: open });
  },

  computeLocally: (params) => {
    return calculateFullResult(params);
  },

  getValidationErrors: (params) => {
    return validateParams(params, DEFAULT_PARAMS);
  },

  saveAll: async () => {
    set({ saveStatus: 'saving' });
    try {
      const { schemes, activeSchemeId, defaultParams, calculateHistory } = get();
      const res = await solarApi.getAllData();
      if (!res.success || !res.data) throw new Error('读取失败');
      const data = res.data as SolarDataFile;
      data.schemes = schemes;
      data.lastActiveSchemeId = activeSchemeId;
      data.defaultParams = defaultParams;
      data.calculateHistory = calculateHistory;
      const putRes = await solarApi.putAllData(data);
      if (putRes.success) {
        set({ saveStatus: 'saved', lastError: null });
      } else {
        set({ saveStatus: 'error', lastError: putRes.error ?? '保存失败' });
      }
    } catch (err) {
      set({ saveStatus: 'error', lastError: err instanceof Error ? err.message : '保存失败' });
    }
    setTimeout(() => {
      if (get().saveStatus !== 'idle') set({ saveStatus: 'idle' });
    }, 1500);
  },
}));
