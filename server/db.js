const mongoose = require('mongoose');

// Connects to MongoDB Atlas with Mongoose (Lab 11).
// On Vercel the same function instance can serve many requests, so if we are
// already connected we reuse that connection instead of opening a new one.
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection; // 1 = already connected
  }
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Add it to your .env file.');
  }
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}

module.exports = connectDB;
