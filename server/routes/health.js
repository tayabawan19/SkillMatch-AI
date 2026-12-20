const express = require('express');
const { getHealth } = require('../controllers/healthController');

// Router for /api/health (Lab 12 routes + controllers pattern).
const router = express.Router();

router.get('/', getHealth);

module.exports = router;
