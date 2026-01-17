'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth';
import { apiService } from '@/lib/api';

interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string; // Backend returns ISO string
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [loading, setLoading] = useState(true);

  // Load todos from API when component mounts
  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setLoading(true);
      const todosData = await apiService.todos.getAll();
      setTodos(todosData);
    } catch (error) {
      console.error('Failed to load todos:', error);
      // Optionally show error to user
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    if (newTodo.trim() !== '') {
      try {
        const newTodoItem = await apiService.todos.create(newTodo);
        setTodos([...todos, newTodoItem]);
        setNewTodo('');
      } catch (error) {
        console.error('Failed to add todo:', error);
        // Optionally show error to user
      }
    }
  };

  const toggleTodo = async (id: string) => {
    try {
      const updatedTodo = await apiService.todos.toggleComplete(id);
      setTodos(
        todos.map(todo =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      );
    } catch (error) {
      console.error('Failed to toggle todo:', error);
      // Optionally show error to user
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      await apiService.todos.delete(id);
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (error) {
      console.error('Failed to delete todo:', error);
      // Optionally show error to user
    }
  };

  const editTodo = async (id: string, newText: string) => {
    try {
      const updatedTodo = await apiService.todos.update(id, { title: newText });
      setTodos(
        todos.map(todo =>
          todo.id === id ? { ...todo, title: newText } : todo
        )
      );
    } catch (error) {
      console.error('Failed to edit todo:', error);
      // Optionally show error to user
    }
  };

  // Filter todos based on selected filter
  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true; // 'all'
  });

  // Count active todos
  const activeCount = todos.filter(todo => !todo.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg shadow-indigo-100">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-indigo-700">Todo App</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-700 font-medium">Welcome, {user?.name}!</span>
            <button
              onClick={logout}
              className="ml-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2 px-4 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Add Todo Form */}
        <div className="mb-8 bg-white rounded-xl shadow-lg p-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              placeholder="What needs to be done?"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
            />
            <button
              onClick={addTodo}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
            >
              Add
            </button>
          </div>
        </div>

        {/* Stats and Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div className="text-gray-600">
            <span className="font-medium">{activeCount}</span> {activeCount === 1 ? 'item' : 'items'} left
          </div>

          <div className="flex space-x-2 bg-white rounded-lg p-1 shadow-inner">
            {(['all', 'active', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  filter === f
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Todo List */}
        <div className="bg-white shadow-xl rounded-xl overflow-hidden">
          {filteredTodos.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-gray-400 mb-2">No todos found</div>
              <div className="text-gray-500 text-sm">
                {filter === 'all'
                  ? 'Add a new todo above!'
                  : filter === 'active'
                    ? 'All todos are completed!'
                    : 'No completed todos yet!'}
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                  onEdit={editTodo}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Clear Completed Button */}
        {todos.some(todo => todo.completed) && (
          <div className="mt-4 text-center">
            <button
              onClick={() => setTodos(todos.filter(todo => !todo.completed))}
              className="text-red-500 hover:text-red-700 text-sm font-medium"
            >
              Clear completed
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

// Todo Item Component
function TodoItem({
  todo,
  onToggle,
  onDelete,
  onEdit
}: {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);

  const handleSave = () => {
    onEdit(todo.id, editText);
    setIsEditing(false);
  };

  return (
    <li className="px-6 py-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center w-full">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => onToggle(todo.id)}
            className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
          />
          <div className="ml-4 min-w-0 flex-1">
            {isEditing ? (
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onBlur={handleSave}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                autoFocus
                className="w-full border-b-2 border-indigo-300 bg-transparent focus:outline-none focus:border-indigo-500 pb-1"
              />
            ) : (
              <p
                className={`text-lg ${
                  todo.completed
                    ? 'line-through text-gray-500'
                    : 'text-gray-800'
                } cursor-pointer transition-all`}
                onClick={() => setIsEditing(true)}
              >
                {todo.text}
              </p>
            )}
          </div>
        </div>
        <div className="flex space-x-3 ml-4">
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="text-indigo-600 hover:text-indigo-800 p-1 rounded-full hover:bg-indigo-100 transition-colors"
              aria-label="Edit todo"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
          )}
          <button
            onClick={() => onDelete(todo.id)}
            className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-100 transition-colors"
            aria-label="Delete todo"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
      <div className="mt-2 text-xs text-gray-500">
        Added: {todo.createdAt.toLocaleDateString()}
      </div>
    </li>
  );
}