const mongoose = require('mongoose');

// A job description. Sample jobs (from the seed script) have user = null and isSample = true.
// "extracted" caches the skills the AI found, so we only ask the AI once per job.
const jobSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, trim: true, default: '', maxlength: 120 },
  text: { type: String, required: true, maxlength: 8000 },
  isSample: { type: Boolean, default: false },
  extracted: {
    required: { type: [String], default: [] },
    preferred: { type: [String], default: [] },
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Job', jobSchema);
