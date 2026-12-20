// Middleware: prints the method, URL, status and time taken for every request (Lab 10).
function logger(req, res, next) {
  const start = Date.now();
  // 'finish' fires after the response has been sent, so we know the status code.
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${ms}ms`);
  });
  next();
}

module.exports = logger;
