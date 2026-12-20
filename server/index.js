// Local development only: start the Express app on a port (Lab 9).
// On Vercel this file is NOT used; api/index.js is used instead.
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
