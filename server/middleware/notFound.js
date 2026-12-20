// Middleware: runs when no route matched, and sends a 404 JSON error (Lab 10/12).
function notFound(req, res) {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
}

module.exports = notFound;
