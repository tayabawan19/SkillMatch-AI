const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const validateId = require('../middleware/validateId');
const c = require('../controllers/jobController');

// Routes for /api/jobs (Lab 12). "/samples" must come before "/:id" routes.
const router = express.Router();
router.use(requireAuth);

router.get('/samples', c.listSamples);
router.post('/', c.createJob);
router.get('/', c.listJobs);
router.delete('/:id', validateId, c.deleteJob);

module.exports = router;
