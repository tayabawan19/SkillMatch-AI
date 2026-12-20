const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const validateId = require('../middleware/validateId');
const upload = require('../middleware/upload');
const c = require('../controllers/resumeController');

// Routes for /api/resumes. Every route needs a logged-in user (Lab 12).
const router = express.Router();
router.use(requireAuth);

router.post('/', upload, c.createResume); // upload (multer) runs first and fills req.file
router.get('/', c.listResumes);
router.get('/:id', validateId, c.getResume);
router.put('/:id', validateId, c.updateResume);
router.delete('/:id', validateId, c.deleteResume);

module.exports = router;
