# Frontend Configuration Guide

## Connecting Your Next.js Frontend to the Backend API

This guide explains how to update your existing Next.js todo application to communicate with the new backend API.

### 1. Update Environment Variables

First, add the backend API URL to your frontend's environment variables. In your frontend project root, create or update the `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 2. Update API Service Functions

Replace your existing mock API calls with actual API calls to the backend. Create or update your API service file (e.g., `lib/api.js`):

```javascript
// lib/api.js
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Helper function to include auth token
const getAuthHeaders = (token) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`
});

// AUTHENTICATION API CALLS
export const registerUser = async (userData) => {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userData)
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  return data;
};

export const loginUser = async (credentials) => {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Login failed');
  }

  return data;
};

export const getUserProfile = async (token) => {
  const res = await fetch(`${API_BASE_URL}/auth/profile`, {
    headers: getAuthHeaders(token)
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch user profile');
  }

  return data;
};

// TODO API CALLS
export const getTodos = async (token) => {
  const res = await fetch(`${API_BASE_URL}/todos`, {
    headers: getAuthHeaders(token)
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch todos');
  }

  return data;
};

export const createTodo = async (token, todoData) => {
  const res = await fetch(`${API_BASE_URL}/todos`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify(todoData)
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to create todo');
  }

  return data;
};

export const updateTodo = async (token, id, todoData) => {
  const res = await fetch(`${API_BASE_URL}/todos/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(token),
    body: JSON.stringify(todoData)
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to update todo');
  }

  return data;
};

export const deleteTodo = async (token, id) => {
  const res = await fetch(`${API_BASE_URL}/todos/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(token)
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to delete todo');
  }

  return data;
};

export const toggleTodo = async (token, id) => {
  const res = await fetch(`${API_BASE_URL}/todos/${id}/toggle`, {
    method: 'PATCH',
    headers: getAuthHeaders(token)
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Failed to toggle todo');
  }

  return data;
};
```

### 3. Update Authentication Service

Update your authentication service (`lib/auth.ts`) to use the backend API instead of mock data:

```typescript
// lib/auth.ts
import { User } from '../types/user';

class AuthService {
  async register(name: string, email: string, password: string): Promise<{ user: User, token: string }> {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    // Store token in localStorage
    localStorage.setItem('token', data.token);

    return { user: data.user, token: data.token };
  }

  async login(email: string, password: string): Promise<{ user: User, token: string }> {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    // Store token in localStorage
    localStorage.setItem('token', data.token);

    return { user: data.user, token: data.token };
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  getCurrentUser(): User | null {
    const token = localStorage.getItem('token');
    if (!token) return null;

    // Decode token to get user info or make an API call to get user profile
    // For simplicity, we'll make an API call
    return null; // This would be replaced with an actual API call
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}

export default new AuthService();
```

### 4. Update Context Provider

Update your authentication context (`context/auth.tsx`) to use the new auth service:

```typescript
// context/auth.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types/user';
import AuthService from '../lib/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check if user is authenticated on initial load
    const checkAuthStatus = async () => {
      if (AuthService.isAuthenticated()) {
        try {
          // Fetch user profile from backend
          const token = AuthService.getToken();
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/profile`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
          } else {
            // Token might be invalid, logout user
            AuthService.logout();
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          AuthService.logout();
        }
      }
      setLoading(false);
    };

    checkAuthStatus();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { user, token } = await AuthService.login(email, password);
      setUser(user);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const { user, token } = await AuthService.register(name, email, password);
      setUser(user);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    AuthService.logout();
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

### 5. Update Todo Operations in Your Components

Finally, update your dashboard component to use the new API calls instead of local state:

```typescript
// app/dashboard/page.tsx (or wherever your todo operations happen)
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/auth';
import { getTodos, createTodo, updateTodo, deleteTodo, toggleTodo } from '../../lib/api';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (token) {
      fetchTodos();
    }
  }, [token]);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await getTodos(token);
      setTodos(response.data);
    } catch (error) {
      console.error('Error fetching todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTodo.trim()) return;

    try {
      const response = await createTodo(token, { text: newTodo });
      setTodos([response.data, ...todos]);
      setNewTodo('');
    } catch (error) {
      console.error('Error adding todo:', error);
    }
  };

  const handleToggleTodo = async (id: string) => {
    try {
      const response = await toggleTodo(token, id);
      setTodos(todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : response.data
      ));
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      await deleteTodo(token, id);
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const startEditing = (id: string, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;

    try {
      const response = await updateTodo(token, editingId, { text: editText });
      setTodos(todos.map(todo =>
        todo.id === editingId ? response.data : todo
      ));
      cancelEditing();
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditText('');
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Your existing dashboard UI */}
      <form onSubmit={handleAddTodo} className="mb-8">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Add a new todo..."
          className="border border-gray-300 rounded-lg px-4 py-2 w-full mb-2"
        />
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Add Todo
        </button>
      </form>

      <div className="space-y-4">
        {todos.map(todo => (
          <div key={todo.id} className={`flex items-center justify-between p-4 border rounded-lg ${todo.completed ? 'bg-green-50' : ''}`}>
            {editingId === todo.id ? (
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="border border-gray-300 rounded px-2 py-1 flex-1"
                  autoFocus
                />
                <button
                  onClick={handleSaveEdit}
                  className="bg-green-500 text-white px-3 py-1 rounded"
                >
                  Save
                </button>
                <button
                  onClick={cancelEditing}
                  className="bg-gray-500 text-white px-3 py-1 rounded"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center flex-1">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleTodo(todo.id)}
                    className="mr-3 h-5 w-5"
                  />
                  <span className={`${todo.completed ? 'line-through text-gray-500' : ''}`}>
                    {todo.text}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEditing(todo.id, todo.text)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteTodo(todo.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 6. Run Both Servers

1. Start your backend server:
```bash
cd todo-app/backend
npm run dev
```

2. Start your frontend server:
```bash
cd todo-app (your frontend directory)
npm run dev
```

Your frontend should now communicate with the backend API instead of using local storage, allowing for persistent data and multi-user support.