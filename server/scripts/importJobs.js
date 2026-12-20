// Import script: saves real job postings from Adzuna and Arbeitnow into MongoDB (Lab 11 Task 3 style).
// Run: npm run import:jobs   Safe to run many times: postings already saved are skipped.
// Users never call the job APIs; they only read what this script saved.
const mongoose = require('mongoose');
const connectDB = require('../db');
const Job = require('../models/Job');
const { fetchAdzuna, fetchArbeitnowPage } = require('../services/jobSources');

// The role searches. Arbeitnow has no search, so its jobs are matched by these title keywords.
const ROLES = [
  { search: 'junior frontend developer', keywords: ['frontend', 'front-end', 'front end'] },
  { search: 'MERN stack developer', keywords: ['mern', 'full stack', 'fullstack', 'full-stack'] },
  { search: 'react native developer', keywords: ['react native', 'mobile developer', 'mobile engineer'] },
  { search: 'data analyst intern', keywords: ['data analyst', 'analytics'] },
  { search: 'machine learning intern', keywords: ['machine learning', 'ml engineer', 'ai engineer'] },
  { search: 'node.js backend developer', keywords: ['node', 'backend', 'back-end', 'back end'] },
  { search: 'QA automation engineer', keywords: ['qa', 'test automation', 'quality assurance'] },
  { search: 'devops intern', keywords: ['devops', 'site reliability', 'platform engineer'] },
];
const PER_ROLE = 30; // at most 30 postings per role and source
const MIN_TEXT = 300; // skip postings with too little description to find skills in
const ARBEITNOW_PAGES = 3; // 3 pages x 300 = the 900 newest Arbeitnow jobs
const PAUSE_MS = 1500; // short pause between API calls, to respect rate limits

// Helper: waits "ms" milliseconds (Lab 8 Promise + setTimeout).
function pause(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Saves new postings one by one and updates the counts for their source.
async function saveJobs(jobs, counts) {
  for (const job of jobs) {
    counts.fetched++;
    if (job.text.length < MIN_TEXT) { counts.tooShort++; continue; }
    const exists = await Job.exists({ source: job.source, externalId: job.externalId });
    if (exists) { counts.duplicates++; continue; }
    await Job.create({ ...job, user: null, isSample: true, importedAt: new Date() });
    counts.saved++;
  }
}

// Connects, imports every role from every source, prints a summary and closes the connection.
async function importJobs() {
  const summary = {
    adzuna: { fetched: 0, saved: 0, duplicates: 0, tooShort: 0 },
    arbeitnow: { fetched: 0, saved: 0, duplicates: 0, tooShort: 0 },
  };
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    const useAdzuna = Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY);
    if (!useAdzuna) console.log('Adzuna skipped: set ADZUNA_APP_ID and ADZUNA_APP_KEY in .env');

    // Arbeitnow: download a few pages once, then pick matching titles for each role below.
    let arbeitnowJobs = [];
    for (let page = 1; page <= ARBEITNOW_PAGES; page++) {
      arbeitnowJobs = arbeitnowJobs.concat(await fetchArbeitnowPage(page));
      await pause(PAUSE_MS);
    }
    console.log(`Arbeitnow: downloaded ${arbeitnowJobs.length} postings`);

    for (const role of ROLES) {
      if (useAdzuna) {
        await saveJobs(await fetchAdzuna(role.search, PER_ROLE), summary.adzuna);
        await pause(PAUSE_MS);
      }
      const matches = arbeitnowJobs.filter((job) => role.keywords.some((word) => job.title.toLowerCase().includes(word)));
      await saveJobs(matches.slice(0, PER_ROLE), summary.arbeitnow);
      console.log(`${role.search}: done (${matches.length} Arbeitnow title matches)`);
    }
  } catch (err) {
    if (err.status === 429) console.error('Stopped: the API said "too many requests" (429). Try again later.');
    else console.error('Import failed:', err.message);
    process.exitCode = 1;
  } finally {
    console.table(summary); // fetched / saved / duplicates / tooShort per source
    await mongoose.connection.close();
    console.log('Connection closed');
  }
}

importJobs();
