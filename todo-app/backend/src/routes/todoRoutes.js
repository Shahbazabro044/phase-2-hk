const express = require('express');
const { getTodos, createTodo, updateTodo, deleteTodo, toggleTodo } = require('../controllers/todoController');
const { protect } = require('../middleware/auth');
const { validateTodo, handleValidationErrors } = require('../middleware/validation');
const router = express.Router();

router.route('/')
  .get(protect, getTodos)
  .post(protect, validateTodo, handleValidationErrors, createTodo);

router.route('/:id')
  .put(protect, validateTodo, handleValidationErrors, updateTodo)
  .delete(protect, deleteTodo);

router.route('/:id/toggle').patch(protect, toggleTodo);

module.exports = router;