// API Base URL - configurable for mobile builds
// For web: uses proxy (vite.config.ts)
// For mobile: set VITE_API_URL environment variable or update this directly
const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const API_BASE = API_BASE_URL ? `${API_BASE_URL}/api` : '/api';

function getToken(): string | null {
  return localStorage.getItem('shareit_token');
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }

  // Handle CSV downloads
  const contentType = res.headers.get('content-type');
  if (contentType?.includes('text/csv')) {
    return (await res.text()) as unknown as T;
  }

  return res.json();
}

// Auth
export const api = {
  auth: {
    register: (data: { name: string; email: string; password: string }) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

    login: (data: { email: string; password: string }) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

    me: () => request('/auth/me'),

    updateProfile: (data: { name?: string; default_currency?: string }) =>
      request('/auth/me', { method: 'PUT', body: JSON.stringify(data) }),

    searchUsers: (q: string) =>
      request(`/auth/search?q=${encodeURIComponent(q)}`),
  },

  groups: {
    list: () => request('/groups'),

    get: (id: string) => request(`/groups/${id}`),

    create: (data: { name: string; description?: string; base_currency?: string }) =>
      request('/groups', { method: 'POST', body: JSON.stringify(data) }),

    update: (id: string, data: { name?: string; description?: string; base_currency?: string }) =>
      request(`/groups/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

    delete: (id: string) =>
      request(`/groups/${id}`, { method: 'DELETE' }),

    addMember: (groupId: string, data: { email?: string; user_id?: string; role?: string }) =>
      request(`/groups/${groupId}/members`, { method: 'POST', body: JSON.stringify(data) }),

    updateMemberRole: (groupId: string, userId: string, role: string) =>
      request(`/groups/${groupId}/members/${userId}`, { method: 'PUT', body: JSON.stringify({ role }) }),

    removeMember: (groupId: string, userId: string) =>
      request(`/groups/${groupId}/members/${userId}`, { method: 'DELETE' }),

    getBalances: (groupId: string) =>
      request(`/groups/${groupId}/balances`),
  },

  expenses: {
    listByGroup: (groupId: string, filters?: { month?: number; year?: number; category?: string }) => {
      let qs = '';
      if (filters) {
        const params = new URLSearchParams();
        if (filters.month) params.set('month', String(filters.month));
        if (filters.year) params.set('year', String(filters.year));
        if (filters.category) params.set('category', filters.category);
        qs = `?${params.toString()}`;
      }
      return request(`/expenses/group/${groupId}${qs}`);
    },

    create: (data: {
      group_id: string;
      description: string;
      amount: number;
      currency?: string;
      category?: string;
      paid_by?: string;
      splits: { user_id: string; amount: number; percentage?: number }[];
    }) =>
      request('/expenses', { method: 'POST', body: JSON.stringify(data) }),

    update: (id: string, data: any) =>
      request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

    delete: (id: string) =>
      request(`/expenses/${id}`, { method: 'DELETE' }),

    getSummary: (groupId: string) =>
      request(`/expenses/summary/${groupId}`),

    exportCSV: (groupId: string) =>
      request<string>(`/expenses/export/${groupId}`),

    sync: (expenses: any[]) =>
      request('/expenses/sync', { method: 'POST', body: JSON.stringify({ expenses }) }),
  },
};
