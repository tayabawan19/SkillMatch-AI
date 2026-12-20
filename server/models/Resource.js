const mongoose = require('mongoose');

// A real learning resource from our checked catalog (server/data/resources.json).
// skillTags are lowercase skill names, used to match a resource to a skill gap.
const resourceSchema = new mongoose.Schema({
  skillTags: { type: [String], required: true },
  title: { type: String, required: true },
  provider: { type: String, required: true },
  url: { type: String, required: true },
  type: { type: String, default: 'Course' },
  cost: { type: String, enum: ['Free', 'Free audit', 'Paid'], default: 'Free' },
  hours: { type: Number, default: 1 },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  verifiedAt: { type: Date },
});

module.exports = mongoose.model('Resource', resourceSchema);
