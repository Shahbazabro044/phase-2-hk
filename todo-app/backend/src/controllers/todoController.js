const Todo = require('../models/Todo');
const asyncHandler = require('express-async-handler');

// @desc    Get all todos for logged in user
// @route   GET /api/todos
// @access  Private
const getTodos = asyncHandler(async (req, res) => {
  const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: todos.length,
    data: todos
  });
});

// @desc    Create new todo
// @route   POST /api/todos
// @access  Private
const createTodo = asyncHandler(async (req, res) => {
  const { text } = req.body;

  // Validation
  if (!text) {
    return res.status(400).json({
      success: false,
      message: 'Please provide todo text'
    });
  }

  const todo = await Todo.create({
    text,
    user: req.user.id
  });

  res.status(201).json({
    success: true,
    data: todo
  });
});

// @desc    Update todo
// @route   PUT /api/todos/:id
// @access  Private
const updateTodo = asyncHandler(async (req, res) => {
  let todo = await Todo.findById(req.params.id);

  if (!todo) {
    return res.status(404).json({
      success: false,
      message: `Todo not found with id ${req.params.id}`
    });
  }

  // Check user owns todo
  if (todo.user.toString() !== req.user.id.toString()) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to update this todo'
    });
  }

  todo = await Todo.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    success: true,
    data: todo
  });
});

// @desc    Delete todo
// @route   DELETE /api/todos/:id
// @access  Private
const deleteTodo = asyncHandler(async (req, res) => {
  const todo = await Todo.findById(req.params.id);

  if (!todo) {
    return res.status(404).json({
      success: false,
      message: `Todo not found with id ${req.params.id}`
    });
  }

  // Check user owns todo
  if (todo.user.toString() !== req.user.id.toString()) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to delete this todo'
    });
  }

  await todo.remove();

  res.status(200).json({
    success: true,
    message: 'Todo deleted successfully',
    data: {}
  });
});

// @desc    Toggle todo completion status
// @route   PATCH /api/todos/:id/toggle
// @access  Private
const toggleTodo = asyncHandler(async (req, res) => {
  let todo = await Todo.findById(req.params.id);

  if (!todo) {
    return res.status(404).json({
      success: false,
      message: `Todo not found with id ${req.params.id}`
    });
  }

  // Check user owns todo
  if (todo.user.toString() !== req.user.id.toString()) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to update this todo'
    });
  }

  // Toggle completion status
  todo.completed = !todo.completed;

  const updatedTodo = await Todo.findByIdAndUpdate(
    req.params.id,
    { completed: todo.completed },
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    success: true,
    data: updatedTodo
  });
});

module.exports = {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  toggleTodo
};