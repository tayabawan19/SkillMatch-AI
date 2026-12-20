const multer = require('multer');

// Middleware: receives one uploaded file called "resume" (Lab 10 + multer).
// memoryStorage keeps the file in RAM (req.file.buffer). We never write to disk,
// because Vercel serverless functions have no permanent disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // 4 MB
  // Only allow PDF and plain-text files.
  fileFilter(req, file, callback) {
    const name = file.originalname.toLowerCase();
    const isPdf = file.mimetype === 'application/pdf' && name.endsWith('.pdf');
    const isText = file.mimetype === 'text/plain' && name.endsWith('.txt');
    if (isPdf || isText) return callback(null, true);
    const error = new Error('Only PDF or .txt files are allowed.');
    error.status = 400;
    callback(error);
  },
});

module.exports = upload.single('resume');
