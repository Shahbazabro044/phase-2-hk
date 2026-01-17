const express = require('express');
const request = require('supertest');
const app = express();

// Middleware to parse JSON
app.use(express.json());

// Mock authentication middleware for testing
app.use((req, res, next) => {
  req.user = { id: 'mockUserId123' };
  next();
});

// Import and mount routes
const authRoutes = require('./src/routes/authRoutes');
const todoRoutes = require('./src/routes/todoRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

// Handle undefined routes
app.all('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

module.exports = app;