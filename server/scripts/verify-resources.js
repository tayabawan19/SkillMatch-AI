// Script: checks that every link in server/data/resources.json really loads.  Run: npm run verify:resources
// Add --update to write today's date into "verifiedAt" for every link that passed.
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'data', 'resources.json');
const resources = JSON.parse(fs.readFileSync(FILE, 'utf8'));

// Loads one URL and decides if it works: HTTP status below 400 and the page title is not a "not found" page.
async function checkUrl(url) {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (link checker)', Accept: 'text/html,*/*' },
      signal: AbortSignal.timeout(20000),
    });
    if (res.status >= 400) return { ok: false, reason: `HTTP ${res.status}` };
    const html = await res.text();
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';
    if (/404|not found|page not found/i.test(title)) return { ok: false, reason: `Looks like a 404 page: "${title}"` };
    return { ok: true, title };
  } catch (err) {
    return { ok: false, reason: err.name === 'TimeoutError' ? 'Timed out' : err.message };
  }
}

// Checks all links, 8 at a time, and prints a summary.
async function main() {
  const update = process.argv.includes('--update');
  const today = new Date().toISOString().slice(0, 10);
  const failures = [];
  let passed = 0;

  for (let i = 0; i < resources.length; i += 8) {
    const batch = resources.slice(i, i + 8);
    const results = await Promise.all(batch.map((r) => checkUrl(r.url)));
    results.forEach((result, j) => {
      const resource = batch[j];
      if (result.ok) {
        passed++;
        if (update) resource.verifiedAt = today;
      } else {
        failures.push({ title: resource.title, url: resource.url, reason: result.reason });
      }
    });
  }

  console.log(`Checked ${resources.length} links: ${passed} passed, ${failures.length} failed.`);
  failures.forEach((f) => console.log(`  FAIL  ${f.title}\n        ${f.url}\n        ${f.reason}`));
  if (update) {
    fs.writeFileSync(FILE, JSON.stringify(resources, null, 2) + '\n');
    console.log(`Wrote verifiedAt = ${today} for passing links.`);
  }
  if (failures.length > 0) process.exitCode = 1;
}

main();
