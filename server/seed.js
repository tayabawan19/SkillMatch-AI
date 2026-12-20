// Seed script (Lab 11 Task 3): fills the database with sample jobs and the resource catalog.
// Run: npm run seed   Safe to run many times.
const mongoose = require('mongoose');
const connectDB = require('./db');
const Job = require('./models/Job');
const Resource = require('./models/Resource');
const sampleJobs = require('./data/sample-jobs.json');
const resources = require('./data/resources.json');

// Connects, replaces the sample jobs and resources, prints a summary and closes the connection.
async function seed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Only the seeded practice jobs are replaced; imported real postings (with a source) are kept.
    const removedJobs = await Job.deleteMany({ isSample: true, source: { $in: ['', null] } });
    const jobs = await Job.insertMany(sampleJobs.map((job) => ({ ...job, user: null, isSample: true })));
    console.log(`Sample jobs: removed ${removedJobs.deletedCount}, inserted ${jobs.length}`);

    // Resources are updated by URL (upsert) instead of deleted, so their ids stay the same
    // and recommendations saved in old analyses still point to the right resource.
    for (const r of resources) {
      const data = { ...r, skillTags: r.skillTags.map((tag) => tag.toLowerCase()) };
      await Resource.updateOne({ url: r.url }, data, { upsert: true });
    }
    const urls = resources.map((r) => r.url);
    const removed = await Resource.deleteMany({ url: { $nin: urls } }); // links removed from the JSON file
    const skills = new Set(resources.flatMap((r) => r.skillTags.map((tag) => tag.toLowerCase())));
    console.log(`Resources: ${resources.length} saved covering ${skills.size} skills, ${removed.deletedCount} old ones removed`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log('Connection closed');
  }
}

seed();
