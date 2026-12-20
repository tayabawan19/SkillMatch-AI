const jwt = require('jsonwebtoken');

// Middleware: blocks the request unless it has a valid JWT (Lab 10/12).
// The client sends the header:  Authorization: Bearer <token>
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const parts = header.split(' ');

  if (parts[0] !== 'Bearer' || !parts[1]) {
    return res.status(401).json({ success: false, error: 'Please log in first.' });
  }

  try {
    // jwt.verify checks the signature and the expiry date. It throws if either is wrong.
    const payload = jwt.verify(parts[1], process.env.JWT_SECRET);
    req.user = { id: payload.id }; // later code uses req.user.id to find only this user's data
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Your session has expired. Please log in again.' });
  }
}

module.exports = requireAuth;
