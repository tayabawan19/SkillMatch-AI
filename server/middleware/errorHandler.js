// Error-handling middleware: Express knows it is an error handler because it has
// 4 parameters (err, req, res, next) (Lab 10/12). Any next(err) or thrown error ends here.
function errorHandler(err, req, res, next) {
  console.error(err);

  // Multer (file upload) errors, e.g. file bigger than 4 MB.
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, error: 'File is too large. The maximum size is 4 MB.' });
  }
  // Body was not valid JSON.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: 'Request body is not valid JSON.' });
  }
  // Body bigger than the express.json limit.
  if (err.type === 'entity.too.large') {
    return res.status(400).json({ success: false, error: 'Request body is too large.' });
  }

  const status = err.status || 500;
  // For 500 errors we hide internal details from the user.
  const message = status === 500 ? 'Something went wrong on the server.' : err.message;
  res.status(status).json({ success: false, error: message });
}

module.exports = errorHandler;
