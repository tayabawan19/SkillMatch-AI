const mongoose = require('mongoose');

// GET /api/health: tells the client the API is running and the database is connected (Lab 9/12).
// The connectDB middleware in app.js has already run before this.
async function getHealth(req, res) {
  try {
    const connected = mongoose.connection.readyState === 1;
    res.json({ success: true, data: { db: connected ? 'connected' : 'disconnected' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = { getHealth };
