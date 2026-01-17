// API service to connect to the backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface User {
  id: string;
  email: string;
  name: string;
}

interface ApiOptions {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
}

const apiRequest = async (endpoint: string, options: ApiOptions = {}) => {
  const { method = 'GET', body, headers = {} } = options;

  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...(body && { body: JSON.stringify(body) }),
  };

  // Include token if available
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Network error' }));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const apiService = {
  // Auth API calls
  auth: {
    login: (email: string, password: string) =>
      apiRequest('/auth/login', { method: 'POST', body: { email, password } }),

    register: (name: string, email: string, password: string) =>
      apiRequest('/auth/register', { method: 'POST', body: { name, email, password } }),

    getProfile: () =>
      apiRequest('/auth/profile'),

    logout: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
      }
    }
  },

  // Todo API calls
  todos: {
    getAll: () => apiRequest('/todos'),

    create: (title: string, description?: string) =>
      apiRequest('/todos', { method: 'POST', body: { title, description } }),

    update: (id: string, data: Partial<{ title: string; description: string; completed: boolean }>) =>
      apiRequest(`/todos/${id}`, { method: 'PUT', body: data }),

    toggleComplete: (id: string) =>
      apiRequest(`/todos/${id}/toggle`, { method: 'PATCH' }),

    delete: (id: string) =>
      apiRequest(`/todos/${id}`, { method: 'DELETE' })
  }
};