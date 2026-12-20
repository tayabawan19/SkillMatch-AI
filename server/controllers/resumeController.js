const Resume = require('../models/Resume');
const { getResumeText, parseResumeWithAI, cleanParsed } = require('../services/resumeParser');

// POST /api/resumes: reads the uploaded file (or pasted text), asks the AI to parse it, saves it.
async function createResume(req, res) {
  try {
    const text = await getResumeText(req.file, req.body.text);
    const parsed = await parseResumeWithAI(text);
    const resume = await Resume.create({
      user: req.user.id,
      fileName: req.file ? req.file.originalname.slice(0, 120) : 'Pasted text',
      rawText: text,
      parsed,
    });
    res.status(201).json({ success: true, data: resume });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ success: false, error: err.status ? err.message : 'Could not process the resume.' });
  }
}

// GET /api/resumes: lists only this user's resumes, newest first (without the long raw text).
async function listResumes(req, res) {
  try {
    const resumes = await Resume.find({ user: req.user.id }).select('-rawText').sort({ createdAt: -1 });
    res.json({ success: true, data: resumes });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load resumes.' });
  }
}

// GET /api/resumes/:id: one resume, only if it belongs to this user.
async function getResume(req, res) {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user.id });
    if (!resume) return res.status(404).json({ success: false, error: 'Resume not found.' });
    res.json({ success: true, data: resume });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not load the resume.' });
  }
}

// PUT /api/resumes/:id: saves the student's edits to the parsed data and marks it confirmed.
async function updateResume(req, res) {
  try {
    if (!req.body.parsed || typeof req.body.parsed !== 'object') {
      return res.status(400).json({ success: false, error: 'Parsed resume data is required.' });
    }
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { parsed: cleanParsed(req.body.parsed), confirmed: true },
      { returnDocument: 'after' } // return the document AFTER the update
    );
    if (!resume) return res.status(404).json({ success: false, error: 'Resume not found.' });
    res.json({ success: true, data: resume });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not save the resume.' });
  }
}

// DELETE /api/resumes/:id: deletes one of this user's resumes.
async function deleteResume(req, res) {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!resume) return res.status(404).json({ success: false, error: 'Resume not found.' });
    res.json({ success: true, data: { id: resume._id } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not delete the resume.' });
  }
}

module.exports = { createResume, listResumes, getResume, updateResume, deleteResume };
