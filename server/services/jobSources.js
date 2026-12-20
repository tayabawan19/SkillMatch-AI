// Job sources: fetch real job postings from free job APIs (used only by scripts/importJobs.js).
// Each source has its own small function that returns jobs in the same shape:
// { source, externalId, title, company, text, sourceUrl }

// Display names for each source (used in the PDF report and the email).
const SOURCE_NAMES = { adzuna: 'Adzuna', arbeitnow: 'Arbeitnow' };

// Adzuna country to search ('gb' = United Kingdom). Other codes include us, ca, au, in, de.
const ADZUNA_COUNTRY = 'gb';

// Helper: turns special HTML codes like &amp; or &lt; back into normal characters.
function decodeEntities(text) {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, '&');
}

// Helper: turns an HTML description into plain text (Lab 2 HTML tags removed with a regular expression).
// Arbeitnow sends HTML that is escaped twice, so we decode before and after removing the tags.
function stripHtml(html) {
  let text = decodeEntities(decodeEntities(String(html || '')));
  text = text.replace(/<(br|\/p|\/li|\/div|\/h\d)\s*\/?>/gi, '\n'); // line breaks where blocks end
  text = text.replace(/<[^>]*>/g, ' '); // remove every other tag
  text = decodeEntities(text);
  return text.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

// Helper: throws a clear error for a failed request. err.status lets the script stop on 429.
function checkResponse(res, name) {
  if (res.ok) return;
  const err = new Error(`${name} answered with HTTP ${res.status}`);
  err.status = res.status;
  throw err;
}

// Adzuna: searches by keywords and returns up to "howMany" jobs (Lab 14 fetch, on the server).
// Note: Adzuna only sends the first part of each description, not the full text.
async function fetchAdzuna(search, howMany) {
  const params = new URLSearchParams({
    app_id: process.env.ADZUNA_APP_ID,
    app_key: process.env.ADZUNA_APP_KEY,
    what: search,
    results_per_page: String(howMany),
    'content-type': 'application/json',
  });
  const res = await fetch(`https://api.adzuna.com/v1/api/jobs/${ADZUNA_COUNTRY}/search/1?${params}`);
  checkResponse(res, 'Adzuna');
  const json = await res.json();
  return json.results.map((job) => ({
    source: 'adzuna',
    externalId: String(job.id),
    title: stripHtml(job.title).slice(0, 120),
    company: job.company ? stripHtml(job.company.display_name || '').slice(0, 120) : '',
    text: stripHtml(job.description).slice(0, 8000),
    sourceUrl: job.redirect_url,
  }));
}

// Arbeitnow: no key and no search, so we download one page (up to 300 newest jobs) at a time.
async function fetchArbeitnowPage(page) {
  const res = await fetch(`https://www.arbeitnow.com/api/job-board-api?page=${page}`);
  checkResponse(res, 'Arbeitnow');
  const json = await res.json();
  return json.data.map((job) => ({
    source: 'arbeitnow',
    externalId: job.slug,
    title: stripHtml(job.title).slice(0, 120),
    company: stripHtml(job.company_name).slice(0, 120),
    text: stripHtml(job.description).slice(0, 8000),
    sourceUrl: job.url,
  }));
}

module.exports = { SOURCE_NAMES, fetchAdzuna, fetchArbeitnowPage, stripHtml };
