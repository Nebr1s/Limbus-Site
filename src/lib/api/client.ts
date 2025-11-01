// Client-side API service for fetching data from Next.js API routes
// This replaces direct database calls in client components

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  error?: string;
}

// Generic fetch function
async function apiRequest<T>(url: string): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (!response.ok) {
      return {
        data: null as T,
        success: false,
        error: data.error || 'Request failed',
      };
    }
    
    return data;
  } catch (error) {
    return {
      data: null as T,
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

// Sinners API
export const sinnerApi = {
  getAll: async (): Promise<ApiResponse<any[]>> => {
    return apiRequest<any[]>('/api/sinners');
  },
};

// Identities API
export const identityApi = {
  getAll: async (filters?: any): Promise<ApiResponse<any[]>> => {
    const params = new URLSearchParams();
    if (filters?.sinner) params.append('sinner', filters.sinner);
    if (filters?.rarity) params.append('rarity', filters.rarity);
    if (filters?.search) params.append('search', filters.search);
    
    const url = `/api/identities${params.toString() ? `?${params.toString()}` : ''}`;
    return apiRequest<any[]>(url);
  },

  getById: async (id: number): Promise<ApiResponse<any>> => {
    return apiRequest<any>(`/api/identities/${id}`);
  },

  getSkills: async (id: number): Promise<ApiResponse<any[]>> => {
    return apiRequest<any[]>(`/api/identities/${id}/skills`);
  },
};

// EGOs API
export const egoApi = {
  getAll: async (filters?: any): Promise<ApiResponse<any[]>> => {
    const params = new URLSearchParams();
    if (filters?.sinner) params.append('sinner', filters.sinner);
    if (filters?.search) params.append('search', filters.search);
    
    const url = `/api/egos${params.toString() ? `?${params.toString()}` : ''}`;
    return apiRequest<any[]>(url);
  },

  getById: async (id: number): Promise<ApiResponse<any>> => {
    return apiRequest<any>(`/api/egos/${id}`);
  },
};
