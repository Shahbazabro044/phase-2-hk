import { apiService, type User } from './api';

export interface User {
  id: string;
  email: string;
  name: string;
}

export const authService = {
  // Login function that connects to backend API
  async login(email: string, password: string): Promise<User> {
    try {
      const response = await apiService.auth.login(email, password);

      // Store token and user data in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', response.token);
        localStorage.setItem('currentUser', JSON.stringify(response.user));
      }

      return response.user;
    } catch (error) {
      throw error;
    }
  },

  // Register function that connects to backend API
  async register(name: string, email: string, password: string): Promise<User> {
    try {
      const response = await apiService.auth.register(name, email, password);

      // Store token and user data in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', response.token);
        localStorage.setItem('currentUser', JSON.stringify(response.user));
      }

      return response.user;
    } catch (error) {
      throw error;
    }
  },

  // Get current user from localStorage
  getCurrentUser(): User | null {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('currentUser');
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  },

  // Logout function
  logout(): void {
    // Clear local storage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
    }

    // Call backend logout endpoint
    apiService.auth.logout();
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      return !!token;
    }
    return false;
  }
};