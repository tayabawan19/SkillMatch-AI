// Vercel entry point: Vercel runs this file as a serverless function for every /api/* request.
// It simply re-uses our normal Express app (server/app.js).
module.exports = require('../server/app');
