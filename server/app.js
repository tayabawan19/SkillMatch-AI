const express = require('express');
const connectDB = require('./db');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const healthRoutes = require('./routes/health');

// Build the Express app (Lab 9). We export it without app.listen so that
// Vercel (api/index.js) and local dev (server/index.js) can both use it.
const app = express();

app.use(express.json({ limit: '200kb' })); // read JSON bodies into req.body
app.use(logger);

// Middleware: make sure MongoDB is connected before any /api route runs (Lab 10/11).
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection failed:', err.message);
    res.status(500).json({ success: false, error: 'Could not connect to the database.' });
  }
});

// Routes (Lab 12): each file in routes/ handles one resource.
app.use('/api/health', healthRoutes);

// These two must come last (Lab 10).
app.use(notFound);
app.use(errorHandler);

module.exports = app;
