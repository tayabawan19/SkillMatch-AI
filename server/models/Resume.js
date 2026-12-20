const mongoose = require('mongoose');

// One uploaded resume and the data the AI extracted from it (Lab 11).
// "parsed" is what the student checks and edits before analysis.
const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, default: 'Pasted text' },
  rawText: { type: String, required: true, maxlength: 15000 },
  parsed: {
    summary: { type: String, default: '' },
    skills: [{ name: String, category: String, evidence: String }],
    experience: [{ title: String, org: String, duration: String, description: String }],
    education: [{ degree: String, institution: String, period: String }],
  },
  confirmed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Resume', resumeSchema);
