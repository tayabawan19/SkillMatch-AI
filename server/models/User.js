const mongoose = require('mongoose');

// Mongoose schema for a student account (Lab 11). The password field stores
// a bcrypt HASH, never the real password (Lab 15).
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
  password: { type: String, required: true },
  university: { type: String, trim: true, default: '', maxlength: 120 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
