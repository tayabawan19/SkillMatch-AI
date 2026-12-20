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

// GET /api/jobs/samples?search=&page=&limit=&type=: sample and imported postings, one page at a time (Lab 12 Task 1).
// type=practice gives the seeded practice jobs, type=imported the real postings; no type gives both.
async function listSamples(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const filter = { isSample: true };
    if (req.query.type === 'practice') filter.source = { $in: ['', null] };
    if (req.query.type === 'imported') filter.source = { $in: ['adzuna', 'arbeitnow'] };

    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      // Escape regex special characters so the search text is matched literally.
      const safe = req.query.search.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ title: { $regex: safe, $options: 'i' } }, { company: { $regex: safe, $options: 'i' } }];
    }

    const total = await Job.countDocuments(filter);
    const items = await Job.find(filter).sort({ title: 1 }).skip((page - 1) * limit).limit(limit);
    res.json({ success: true, data: items, meta: { total, page, limit } });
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
