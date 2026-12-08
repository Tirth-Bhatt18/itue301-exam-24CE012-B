const express = require('express');
const { login, register } = require('../controllers/authController');
const { validateLogin, validateRegistration } = require('../middleware/validateAuth');

const router = express.Router();

router.post('/register', validateRegistration, register);
router.post('/login', validateLogin, login);

module.exports = router;
