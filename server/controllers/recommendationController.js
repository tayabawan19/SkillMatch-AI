const mongoose = require('mongoose');
const Analysis = require('../models/Analysis');
const { scoreIncreaseIfClosed } = require('../services/scoring');

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

// GET /api/analyses/:id/recommendations: the saved recommendations, with the resource details,
// the gap's priority, and the REAL score increase if that one gap were closed (Module 5).
async function getRecommendations(req, res) {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user.id }).populate('recommendations.resource');
    if (!analysis) return res.status(404).json({ success: false, error: 'Analysis not found.' });

    const list = analysis.recommendations.map((rec) => {
      const skill = analysis.skills.find((s) => s.name === rec.skillName) || {};
      return {
        id: rec._id,
        skillName: rec.skillName,
        kind: skill.kind,
        status: skill.status,
        priority: skill.priority,
        explanation: skill.explanation,
        impact: scoreIncreaseIfClosed(analysis.skills, rec.skillName),
        resource: rec.resource,
        isSearch: rec.isSearch,
        searchUrl: rec.searchUrl,
        enrolled: rec.enrolled,
      };
    });
    // High priority first, then the biggest score impact.
    list.sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3) || b.impact - a.impact);

    res.json({
      success: true,
      data: { analysisId: analysis._id, jobTitle: analysis.jobTitle, company: analysis.company, score: analysis.score, potentialScore: analysis.potentialScore, recommendations: list },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load recommendations.' });
  }
}

// PATCH /api/analyses/:id/recommendations/:recId { enrolled: true|false }: saves the checkbox.
async function setEnrolled(req, res) {
  try {
    if (typeof req.body.enrolled !== 'boolean') {
      return res.status(400).json({ success: false, error: 'enrolled must be true or false.' });
    }
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user.id });
    if (!analysis) return res.status(404).json({ success: false, error: 'Analysis not found.' });

    const rec = mongoose.isValidObjectId(req.params.recId) ? analysis.recommendations.id(req.params.recId) : null; // find a sub-document by its _id
    if (!rec) return res.status(404).json({ success: false, error: 'Recommendation not found.' });
    rec.enrolled = req.body.enrolled;
    await analysis.save();
    res.json({ success: true, data: { id: rec._id, enrolled: rec.enrolled } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not update the recommendation.' });
  }
}

module.exports = { getRecommendations, setEnrolled };
