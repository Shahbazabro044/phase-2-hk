const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/server'); // Adjust path as needed
const User = require('../src/models/User');
const Todo = require('../src/models/Todo');

describe('API Endpoints', () => {
  let authToken;
  let userId;
  let todoId;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/todoapp-test');
  });

  afterAll(async () => {
    // Clean up test database
    await User.deleteMany({});
    await Todo.deleteMany({});
    await mongoose.connection.close();
  });

  describe('Authentication Routes', () => {
    test('should register a new user', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      };

      const res = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.user).toHaveProperty('id');
      expect(res.body.user.name).toBe(userData.name);
      expect(res.body.user.email).toBe(userData.email);
      expect(res.body).toHaveProperty('token');

      userId = res.body.user.id;
      authToken = res.body.token;
    });

    test('should login an existing user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.user).toHaveProperty('id');
      expect(res.body).toHaveProperty('token');
    });

    test('should get user profile', async () => {
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.user).toHaveProperty('id');
      expect(res.body.user.email).toBe('test@example.com');
    });
  });

  describe('Todo Routes', () => {
    test('should create a new todo', async () => {
      const res = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ text: 'Test todo item' })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.text).toBe('Test todo item');
      expect(res.body.data.completed).toBe(false);

      todoId = res.body.data.id;
    });

    test('should get all todos for user', async () => {
      const res = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.count).toBeGreaterThan(0);
    });

    test('should update a todo', async () => {
      const res = await request(app)
        .put(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ text: 'Updated todo item' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.text).toBe('Updated todo item');
    });

    test('should toggle todo completion status', async () => {
      const res = await request(app)
        .patch(`/api/todos/${todoId}/toggle`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.completed).toBe('boolean');
    });

    test('should delete a todo', async () => {
      const res = await request(app)
        .delete(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Todo deleted successfully');
    });
  });
});