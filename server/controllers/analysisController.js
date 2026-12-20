const mongoose = require('mongoose');
const Analysis = require('../models/Analysis');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const User = require('../models/User');
const { extractJobSkills, compareSkills } = require('../services/analysis');
const { calculateScore, calculatePotentialScore, getPriority } = require('../services/scoring');
const { buildRecommendations } = require('../services/recommendations');
const { sendAnalysisEmail } = require('../services/mailer');

// POST /api/analyses { resumeId, jobId }: runs the full analysis and saves it (Modules 4 + 6).
async function createAnalysis(req, res) {
  try {
    const { resumeId, jobId } = req.body;
    if (!mongoose.isValidObjectId(resumeId) || !mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({ success: false, error: 'A resume and a job are required.' });
    }

    // Ownership: the resume must be this user's; the job must be this user's or a sample.
    const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
    const job = await Job.findOne({ _id: jobId, $or: [{ user: req.user.id }, { isSample: true }] });
    if (!resume || !job) return res.status(404).json({ success: false, error: 'Resume or job not found.' });
    if (!resume.confirmed) return res.status(400).json({ success: false, error: 'Please confirm your resume first.' });

    // Daily limit, counted from MongoDB, protects the free AI quota.
    const limit = Number(process.env.DAILY_ANALYSIS_LIMIT) || 10;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const usedToday = await Analysis.countDocuments({ user: req.user.id, createdAt: { $gte: startOfToday } });
    if (usedToday >= limit) {
      return res.status(429).json({ success: false, error: `Daily limit reached (${limit} analyses per day). Please try again tomorrow.` });
    }

    // 1) skills the job asks for  2) AI comparison  3) our own scoring formula
    const jobSkills = await extractJobSkills(job);
    if (jobSkills.required.length + jobSkills.preferred.length === 0) {
      return res.status(400).json({ success: false, error: 'No skills could be found in this job description.' });
    }
    const compared = await compareSkills(resume, jobSkills);
    const skills = compared.map((skill) => ({ ...skill, priority: getPriority(skill) }));
    const { score, tier } = calculateScore(skills);

    const analysis = await Analysis.create({
      user: req.user.id,
      resume: resume._id,
      job: job._id,
      jobTitle: job.title,
      company: job.company,
      jobSource: job.source,
      jobSourceUrl: job.sourceUrl,
      score,
      tier,
      potentialScore: calculatePotentialScore(skills),
      skills,
      recommendations: await buildRecommendations(skills),
    });

    // Send the email and WAIT for it (Vercel stops the function after we reply).
    // If it fails, the analysis is still saved; emailStatus tells the user.
    const user = await User.findById(req.user.id);
    analysis.emailStatus = await sendAnalysisEmail(analysis, user);
    await analysis.save();

    res.status(201).json({ success: true, data: analysis });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ success: false, error: err.status ? err.message : 'The analysis failed. Please try again.' });
  }
}

// GET /api/analyses?search=&sort=date|score&page=1&limit=10: this user's history (Lab 11/12 query params).
async function listAnalyses(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const filter = { user: req.user.id };

    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      // Escape regex special characters so the search text is matched literally.
      const safe = req.query.search.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ jobTitle: { $regex: safe, $options: 'i' } }, { company: { $regex: safe, $options: 'i' } }];
    }
    const sort = req.query.sort === 'score' ? { score: -1, createdAt: -1 } : { createdAt: -1 };

    const total = await Analysis.countDocuments(filter);
    const items = await Analysis.find(filter)
      .select('jobTitle company jobSource jobSourceUrl score tier skills.status createdAt emailStatus')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ success: true, data: items, meta: { total, page, limit } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load your history.' });
  }
}

// GET /api/analyses/stats: total scans, best score and score over time, from the user's real analyses.
async function getStats(req, res) {
  try {
    const analyses = await Analysis.find({ user: req.user.id }).select('score jobTitle createdAt').sort({ createdAt: 1 });
    const scores = analyses.map((a) => a.score);
    res.json({
      success: true,
      data: {
        totalScans: analyses.length,
        bestScore: scores.length ? Math.max(...scores) : 0,
        averageScore: scores.length ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length) : 0,
        overTime: analyses.map((a) => ({ id: a._id, date: a.createdAt, score: a.score, jobTitle: a.jobTitle })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load statistics.' });
  }
}

// GET /api/analyses/:id: one analysis, with the resume file name and job (owner only, Lab 11 populate).
async function getAnalysis(req, res) {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user.id })
      .populate('resume', 'fileName createdAt')
      .populate('job', 'title company isSample')
      .populate('recommendations.resource');
    if (!analysis) return res.status(404).json({ success: false, error: 'Analysis not found.' });
    res.json({ success: true, data: analysis });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load the analysis.' });
  }
}

// DELETE /api/analyses/:id: deletes one of this user's analyses.
async function deleteAnalysis(req, res) {
  try {
    const analysis = await Analysis.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!analysis) return res.status(404).json({ success: false, error: 'Analysis not found.' });
    res.json({ success: true, data: { id: analysis._id } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not delete the analysis.' });
  }
}

module.exports = { createAnalysis, listAnalyses, getStats, getAnalysis, deleteAnalysis };
