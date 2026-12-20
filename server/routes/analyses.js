const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const validateId = require('../middleware/validateId');
const analysis = require('../controllers/analysisController');
const recs = require('../controllers/recommendationController');
const report = require('../controllers/reportController');

// Routes for /api/analyses (Lab 12). "/stats" must come before "/:id", or Express would treat "stats" as an id.
const router = express.Router();
router.use(requireAuth);

router.post('/', analysis.createAnalysis);
router.get('/', analysis.listAnalyses);
router.get('/stats', analysis.getStats);
router.get('/:id', validateId, analysis.getAnalysis);
router.delete('/:id', validateId, analysis.deleteAnalysis);

router.get('/:id/recommendations', validateId, recs.getRecommendations);
router.patch('/:id/recommendations/:recId', validateId, recs.setEnrolled);

router.get('/:id/report.pdf', validateId, report.downloadReport);
router.post('/:id/resend-email', validateId, report.resendEmail);

module.exports = router;
