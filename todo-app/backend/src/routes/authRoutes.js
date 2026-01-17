const express = require('express');
const { registerUser, loginUser, getUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validateRegister, validateLogin, handleValidationErrors } = require('../middleware/validation');
const router = express.Router();

router.route('/register').post(validateRegister, handleValidationErrors, registerUser);
router.route('/login').post(validateLogin, handleValidationErrors, loginUser);
router.route('/profile').get(protect, getUserProfile);

module.exports = router;