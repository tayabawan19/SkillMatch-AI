const mongoose = require('mongoose');

// A job description. Sample jobs (from the seed script) have user = null and isSample = true.
// Real postings from the import script (npm run import:jobs) are samples too, with a source and a link.
// "extracted" caches the skills the AI found, so we only ask the AI once per job.
const jobSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, trim: true, default: '', maxlength: 120 },
  text: { type: String, required: true, maxlength: 8000 },
  isSample: { type: Boolean, default: false },
  source: { type: String, enum: ['', 'adzuna', 'arbeitnow'], default: '' }, // '' = typed by a user or seeded
  sourceUrl: { type: String, default: '' }, // link to the original posting
  externalId: { type: String }, // the posting's id at its source
  importedAt: { type: Date },
  extracted: {
    required: { type: [String], default: [] },
    preferred: { type: [String], default: [] },
  },
  createdAt: { type: Date, default: Date.now },
});

// Index: the same posting can only be imported once per source (only jobs that have an externalId).
jobSchema.index({ source: 1, externalId: 1 }, { unique: true, partialFilterExpression: { externalId: { $type: 'string' } } });

module.exports = mongoose.model('Job', jobSchema);
