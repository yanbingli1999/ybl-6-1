import type {
  ApiResponse,
  SolarScheme,
  SolarDataFile,
  CreateSchemeRequest,
  UpdateSchemeRequest,
  SchemeParams,
} from '../../shared/types';

const API_BASE = '/api';

async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const res = await fetch(fullUrl, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers ?? {}),
    },
  });

  const text = await res.text();
  try {
    const json = JSON.parse(text) as ApiResponse<T>;
    if (typeof json.success === 'boolean') return json;
    return {
      success: res.ok,
      data: (json as unknown) as T,
      error: res.ok ? null : text,
    };
  } catch {
    return {
      success: res.ok,
      data: (text as unknown) as T,
      error: res.ok ? null : text,
    };
  }
}

export const solarApi = {
  async health(): Promise<boolean> {
    try {
      const res = await request<{ message: string }>('/health');
      return res.success;
    } catch {
      return false;
    }
  },

  async getAllData(): Promise<ApiResponse<SolarDataFile>> {
    return await request<SolarDataFile>('/data');
  },

  async putAllData(data: SolarDataFile): Promise<ApiResponse<SolarDataFile>> {
    return await request<SolarDataFile>('/data', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async listSchemes(): Promise<ApiResponse<SolarScheme[]>> {
    return await request<SolarScheme[]>('/schemes');
  },

  async createScheme(
    body: CreateSchemeRequest,
  ): Promise<ApiResponse<SolarScheme>> {
    return await request<SolarScheme>('/schemes', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async getScheme(id: string): Promise<ApiResponse<SolarScheme>> {
    return await request<SolarScheme>(`/schemes/${id}`);
  },

  async updateScheme(
    id: string,
    body: UpdateSchemeRequest,
  ): Promise<ApiResponse<SolarScheme>> {
    return await request<SolarScheme>(`/schemes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  async deleteScheme(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return await request<{ deleted: boolean }>(`/schemes/${id}`, {
      method: 'DELETE',
    });
  },

  async setActiveScheme(id: string): Promise<ApiResponse<{ activeSchemeId: string }>> {
    return await request<{ activeSchemeId: string }>(`/schemes/${id}/active`, {
      method: 'PATCH',
      body: JSON.stringify({}),
    });
  },

  async getDefaultParams(): Promise<ApiResponse<Partial<SchemeParams>>> {
    return await request<Partial<SchemeParams>>('/config');
  },

  async updateDefaultParams(
    params: Partial<SchemeParams>,
  ): Promise<ApiResponse<Partial<SchemeParams>>> {
    return await request<Partial<SchemeParams>>('/config', {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  },
};
