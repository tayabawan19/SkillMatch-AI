const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

// helmet: sets safe HTTP headers (e.g. X-Content-Type-Options, no X-Powered-By) (Lab 15).
const helmetMiddleware = helmet();

// CORS: only these websites may call the API from a browser. Not "allow all" (Lab 15).
// In production the React site and the API share one Vercel domain, so CORS is rarely needed,
// but the allow-list still blocks other websites.
const allowedOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
if (process.env.CLIENT_ORIGIN) allowedOrigins.push(process.env.CLIENT_ORIGIN);
const corsMiddleware = cors({ origin: allowedOrigins });

// mongoSanitize: removes keys that start with "$" or contain "." from req.body/query/params,
// so { "email": { "$ne": null } } cannot become a MongoDB operator (NoSQL injection, Lab 15).
const sanitizeMiddleware = mongoSanitize();

// Login rate limit: at most 5 attempts per 10 minutes from one IP address (Lab 15 Activity 2).
// NOTE: on Vercel every function instance keeps its own counter in memory, and instances come and go,
// so this is a basic protection only. A shared store (e.g. Redis) would be needed for a strict limit.
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts. Please wait 10 minutes and try again.' },
});

module.exports = { helmetMiddleware, corsMiddleware, sanitizeMiddleware, loginLimiter };
