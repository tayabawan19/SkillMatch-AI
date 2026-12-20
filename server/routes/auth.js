const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const requireAuth = require('../middleware/requireAuth');
const { loginLimiter } = require('../middleware/security');

// Routes for /api/auth (Lab 12).
const router = express.Router();

router.post('/register', register);
router.post('/login', loginLimiter, login); // max 5 tries per 10 minutes
router.get('/me', requireAuth, getMe); // requireAuth runs first, then getMe

module.exports = router;
