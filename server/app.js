const express = require('express');
const connectDB = require('./db');
const logger = require('./middleware/logger');
const { helmetMiddleware, corsMiddleware, sanitizeMiddleware } = require('./middleware/security');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resumes');
const jobRoutes = require('./routes/jobs');
const analysisRoutes = require('./routes/analyses');

// Warn early with a clear message if the login secret is missing.
if (!process.env.JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET is not set. Login will not work until you add it to .env');
}

// Build the Express app (Lab 9). We export it without app.listen so that
// Vercel (api/index.js) and local dev (server/index.js) can both use it.
const app = express();

// Vercel sits in front of our app as a proxy; this lets req.ip be the real visitor IP (needed by the rate limiter).
app.set('trust proxy', 1);

// Security middleware (Lab 15), then body parsing.
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: '200kb' })); // read JSON bodies into req.body
app.use(sanitizeMiddleware);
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
app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/analyses', analysisRoutes);

// These two must come last (Lab 10).
app.use(notFound);
app.use(errorHandler);

module.exports = app;
