const Job = require('../models/Job');

// POST /api/jobs: saves a job description the student pasted (Module 3).
async function createJob(req, res) {
  try {
    const { title, company, text } = req.body;
    if (typeof title !== 'string' || title.trim().length < 2 || title.length > 120) {
      return res.status(400).json({ success: false, error: 'Job title must be 2 to 120 characters.' });
    }
    if (company !== undefined && (typeof company !== 'string' || company.length > 120)) {
      return res.status(400).json({ success: false, error: 'Company name must be text up to 120 characters.' });
    }
    if (typeof text !== 'string' || text.trim().length < 100 || text.length > 8000) {
      return res.status(400).json({ success: false, error: 'Job description must be 100 to 8000 characters.' });
    }
    const job = await Job.create({ user: req.user.id, title: title.trim(), company: (company || '').trim(), text: text.trim() });
    res.status(201).json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not save the job.' });
  }
}

// GET /api/jobs: this user's saved jobs, newest first.
async function listJobs(req, res) {
  try {
    const jobs = await Job.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load jobs.' });
  }
}

// GET /api/jobs/samples: the sample job postings created by the seed script.
async function listSamples(req, res) {
  try {
    const jobs = await Job.find({ isSample: true }).sort({ title: 1 });
    res.json({ success: true, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load sample jobs.' });
  }
}

// DELETE /api/jobs/:id: deletes one of this user's jobs (samples cannot be deleted, they have no user).
async function deleteJob(req, res) {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!job) return res.status(404).json({ success: false, error: 'Job not found.' });
    res.json({ success: true, data: { id: job._id } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not delete the job.' });
  }
}

module.exports = { createJob, listJobs, listSamples, deleteJob };
