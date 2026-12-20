const mongoose = require('mongoose');

// One skill comparison inside an analysis.
const skillResultSchema = new mongoose.Schema({
  name: String,
  kind: { type: String, enum: ['required', 'preferred'] },
  status: { type: String, enum: ['matched', 'partial', 'missing'] },
  evidence: { type: String, default: '' },
  explanation: { type: String, default: '' },
  priority: { type: String, enum: ['High', 'Medium', 'Low', ''], default: '' },
}, { _id: false });

// One recommended resource for a gap. If the catalog had nothing,
// isSearch is true and searchUrl holds a labelled search link instead of a course.
const recommendationSchema = new mongoose.Schema({
  skillName: String,
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', default: null },
  isSearch: { type: Boolean, default: false },
  searchUrl: { type: String, default: '' },
  enrolled: { type: Boolean, default: false },
});

// The saved result of comparing one resume with one job (Lab 11).
// jobTitle and company are copied here so history still works if the job is deleted.
const analysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  jobTitle: { type: String, default: '' },
  company: { type: String, default: '' },
  jobSource: { type: String, default: '' }, // 'adzuna' or 'arbeitnow' for imported postings
  jobSourceUrl: { type: String, default: '' }, // link to the original posting
  score: { type: Number, required: true, min: 0, max: 100 },
  tier: { type: String, required: true },
  potentialScore: { type: Number, default: 0 },
  skills: [skillResultSchema],
  recommendations: [recommendationSchema],
  emailStatus: { type: String, enum: ['pending', 'sent', 'failed', 'skipped'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Analysis', analysisSchema);
