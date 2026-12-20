const mongoose = require('mongoose');

// Middleware: checks that :id in the URL is a valid MongoDB id before the controller runs (Lab 10/12).
// Without this, Mongoose would throw a CastError for ids like "abc".
function validateId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ success: false, error: 'Not found.' });
  }
  next();
}

module.exports = validateId;
