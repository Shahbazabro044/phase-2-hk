# Todo App Backend

This is the backend API for the Todo application. It provides all necessary endpoints to support the frontend functionality including user authentication and todo management.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Frontend Integration](#frontend-integration)
- [Database Schema](#database-schema)

## Features
- User authentication (register, login, profile)
- Todo management (create, read, update, delete, toggle completion)
- JWT-based authentication
- Input validation and error handling
- Secure password hashing
- RESTful API design

## Tech Stack
- Node.js
- Express.js
- MongoDB/Mongoose
- JSON Web Tokens (JWT)
- Bcrypt for password hashing
- Express Validator for input validation
- Helmet for security headers
- Morgan for logging

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd todo-app/backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (see below)

4. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## Environment Variables

Create a `.env` file in the root directory and add the following variables:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/todoapp
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
NODE_ENV=development
```

## API Documentation

### Authentication Endpoints

#### Register User
- **POST** `/api/auth/register`
- Headers: `Content-Type: application/json`
- Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```
- Response:
```json
{
  "success": true,
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "token": "jwt-token"
}
```

#### Login User
- **POST** `/api/auth/login`
- Headers: `Content-Type: application/json`
- Body:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
- Response:
```json
{
  "success": true,
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "token": "jwt-token"
}
```

#### Get User Profile
- **GET** `/api/auth/profile`
- Headers: `Authorization: Bearer <jwt-token>`
- Response:
```json
{
  "success": true,
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Todo Endpoints

All todo endpoints require authentication.

#### Get All Todos
- **GET** `/api/todos`
- Headers: `Authorization: Bearer <jwt-token>`
- Response:
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "todo-id",
      "text": "Sample todo",
      "completed": false,
      "createdAt": "2023-01-01T00:00:00.000Z",
      "updatedAt": "2023-01-01T00:00:00.000Z",
      "__v": 0
    }
  ]
}
```

#### Create New Todo
- **POST** `/api/todos`
- Headers: `Authorization: Bearer <jwt-token>`, `Content-Type: application/json`
- Body:
```json
{
  "text": "New todo item"
}
```
- Response:
```json
{
  "success": true,
  "data": {
    "id": "todo-id",
    "text": "New todo item",
    "completed": false,
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z",
    "__v": 0
  }
}
```

#### Update Todo
- **PUT** `/api/todos/:id`
- Headers: `Authorization: Bearer <jwt-token>`, `Content-Type: application/json`
- Body:
```json
{
  "text": "Updated todo item"
}
```
- Response:
```json
{
  "success": true,
  "data": {
    "id": "todo-id",
    "text": "Updated todo item",
    "completed": false,
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-02T00:00:00.000Z",
    "__v": 0
  }
}
```

#### Delete Todo
- **DELETE** `/api/todos/:id`
- Headers: `Authorization: Bearer <jwt-token>`
- Response:
```json
{
  "success": true,
  "message": "Todo deleted successfully",
  "data": {}
}
```

#### Toggle Todo Completion Status
- **PATCH** `/api/todos/:id/toggle`
- Headers: `Authorization: Bearer <jwt-token>`
- Response:
```json
{
  "success": true,
  "data": {
    "id": "todo-id",
    "text": "Sample todo",
    "completed": true,
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-02T00:00:00.000Z",
    "__v": 0
  }
}
```

## Frontend Integration

To connect your frontend to this backend:

1. Update your frontend API calls to point to your backend server (e.g., `http://localhost:5000/api`)

2. Store the JWT token received during login in localStorage or sessionStorage

3. Include the token in the Authorization header for protected routes:
```
Authorization: Bearer <token>
```

4. Example frontend API calls:

```javascript
// Register
const register = async (userData) => {
  const res = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userData)
  });
  return res.json();
};

// Login
const login = async (credentials) => {
  const res = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  });
  return res.json();
};

// Get todos
const getTodos = async (token) => {
  const res = await fetch('http://localhost:5000/api/todos', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
};

// Create todo
const createTodo = async (token, todoData) => {
  const res = await fetch('http://localhost:5000/api/todos', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(todoData)
  });
  return res.json();
};
```

## Database Schema

### User Model
- `_id`: ObjectId (primary key)
- `name`: String (required, max 50 chars)
- `email`: String (required, unique)
- `password`: String (required, hashed)
- `createdAt`: Date
- `updatedAt`: Date

### Todo Model
- `_id`: ObjectId (primary key)
- `user`: ObjectId (reference to User, required)
- `text`: String (required, max 500 chars)
- `completed`: Boolean (default: false)
- `createdAt`: Date (default: now)
- `updatedAt`: Date