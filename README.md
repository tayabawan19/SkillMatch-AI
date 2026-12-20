# SkillMatch AI: Job-Readiness Gap Analyzer

COMSATS CSC336 Web Technologies project.

A student uploads a resume (text-based PDF, `.txt`, or pasted text) and chooses a job description. The app shows:
- a **readiness score** (0-100) and tier
- which job skills are **matched**, **partially met** or **missing**, with evidence from the resume
- **real learning resources** for each gap, ordered by priority
- a **PDF report** and an emailed copy
- a **history** of past analyses with a progress chart

**Live URL:** _add your Vercel URL here after deploying_

## How it works

```
Browser (React + Tailwind)
   │  fetch('/api/...')  with  Authorization: Bearer <JWT>
   ▼
Express API (Vercel serverless function at /api)
   ├── MongoDB Atlas (Mongoose)   users, resumes, jobs, analyses, resources
   ├── Gemini API                 reads resumes/jobs and classifies each skill
   └── SMTP (nodemailer)          emails the report
```

1. **Resume**: text is extracted from the PDF (`unpdf`), the AI turns it into skills, experience and education, and the student edits and confirms it.
2. **Job**: the AI lists the job's required and preferred skills (once per job, then cached).
3. **Compare**: one AI call marks each job skill as matched, partial or missing, with an evidence phrase. Our code then checks that answer.
4. **Score**: calculated by **our code** with the formula below. The AI never produces the score.
5. **Recommendations**: chosen from a catalog of **135 checked links** in MongoDB. The AI never writes URLs.

## The score formula

- Every job skill is **required** (weight 2) or **preferred** (weight 1).
- Status points: **Matched = 1**, **Partially met = 0.5**, **Missing = 0**.
- `score = round( sum(weight × points) / sum(weights) × 100 )`
- Tiers: **80+** Strong Fit, **60-79** Good Fit, **40-59** Developing, **below 40** Early Stage.
- Gap priority: missing required = **High**; partial required or missing preferred = **Medium**; partial preferred = **Low**.
- *Impact* of a recommendation = how many points the score would rise if that one gap were closed.
- *Potential score* = the same formula with every gap treated as matched.

**Example:** 3 required skills (2 matched, 1 missing) and 1 preferred skill (partial).
Earned = 2 + 2 + 0 + 0.5 = 4.5. Total weight = 2 + 2 + 2 + 1 = 7. Score = 4.5 / 7 × 100 = **64** (Good Fit).

Code: `server/services/scoring.js`, tests: `tests/scoring.test.js`.

## Folder structure

```
api/index.js                 Vercel entry: re-exports the Express app
server/
  app.js                     builds the Express app (middleware + routes)
  index.js                   local dev only: app.listen(5000)
  db.js                      connectDB(): reuses one Mongo connection
  seed.js                    inserts sample jobs + resource catalog
  models/                    User, Resume, Job, Analysis, Resource (Mongoose schemas)
  controllers/               auth, resume, job, analysis, recommendation, report, health
  routes/                    one router per resource (/api/auth, /api/resumes, ...)
  middleware/                logger, requireAuth, validateId, upload (multer), security, notFound, errorHandler
  services/                  gemini, resumeParser, skills, analysis, scoring, recommendations, reportPdf, mailer, jobSources
  data/                      sample-jobs.json, resources.json, skill-aliases.json
  scripts/                   ai-test, verify-resources, injection-test, importJobs
client/                      Vite + React 18 + Tailwind CSS
  src/api.js                 apiFetch() helper (adds JWT, checks response.ok)
  src/components/            Status, Sidebar, Layout, ProtectedRoute, StepIndicator, ScoreDonut, SkillCard, JobList, RealPostings, JobSource, ResumeEditor
  src/pages/                 Login, Register, Dashboard, UploadResume, TargetJob, Results, Recommendations, History, HealthCheck, NotFound
tests/                       scoring, security, api (node:test)
docs/SECURITY.md             Lab 15 checklist mapped to OWASP Top 10
VIVA_NOTES.md                study notes for the oral exam
```

## Setup (local)

Requirements: Node.js 22 or newer, a free MongoDB Atlas cluster, a Gemini API key.

```bash
npm install                     # server packages
npm install --prefix client     # client packages
cp .env.example .env            # then fill in the values
npm run ai:test                 # checks your Gemini key with one call
npm run seed                    # inserts 8 sample jobs + 135 resources
npm run import:jobs             # optional: imports real postings (see "Job data sources")
npm run dev                     # API on :5000, React on http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | runs server and client together (Vite forwards `/api` to port 5000) |
| `npm run seed` | inserts sample jobs and the resource catalog (safe to run again) |
| `npm run import:jobs` | imports real job postings from Adzuna and Arbeitnow into MongoDB (safe to run again) |
| `npm test` | scoring + security tests; API tests too if `TEST_MONGODB_URI` is set |
| `npm run verify:resources` | checks every catalog link still loads (`--update` stamps `verifiedAt`) |
| `npm run ai:test` | one real Gemini call to check the key |
| `npm run test:injection` | manual prompt-injection test against the real AI |
| `npm run build` | builds the React app into `client/dist` |

## Environment variables

| Name | Where to get it |
|---|---|
| `MONGODB_URI` | Atlas → your cluster → Connect → Drivers. Put a database name before the `?`, e.g. `.../skillmatch?retryWrites=true` |
| `JWT_SECRET` | any long random string: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `GEMINI_API_KEY` | https://aistudio.google.com/apikey |
| `GEMINI_MODEL` | e.g. `gemini-3.5-flash-lite`: fast (about 2 s per call). Bigger "flash" models think for 20-35 s per call and can exceed Vercel's 60 s limit (see https://ai.google.dev/gemini-api/docs/models) |
| `SMTP_HOST`, `SMTP_PORT` | Gmail: `smtp.gmail.com`, `465` |
| `SMTP_USER`, `SMTP_PASS` | your Gmail address and a 16-character **App Password** (Google Account → Security → 2-Step Verification → App passwords) |
| `MAIL_FROM` | e.g. `SkillMatch AI <you@gmail.com>` |
| `DAILY_ANALYSIS_LIMIT` | analyses per user per day, e.g. `10` |
| `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | optional, import script only: free key from https://developer.adzuna.com (without them only Arbeitnow is imported) |
| `CLIENT_ORIGIN` | your production URL, e.g. `https://skillmatch-ai.vercel.app` (CORS allow-list) |
| `TEST_MONGODB_URI` | optional, tests only: a **separate** throwaway database |

If SMTP is not set, analyses still work; the email status shows "skipped".

## Job data sources

Besides the 8 fictional practice jobs, the app can show **real job postings**. They are imported once by `npm run import:jobs` (`server/scripts/importJobs.js`) and saved in MongoDB as sample jobs. Users only read them from our database; the app never calls a job API while someone is using it. No website is scraped: both sources are official public APIs.

| Source | How we use it | Terms |
|---|---|---|
| [Adzuna API](https://developer.adzuna.com) | keyword search per role, UK (`gb`), up to 30 results each. Needs `ADZUNA_APP_ID` and `ADZUNA_APP_KEY`. Adzuna only returns the start of each description, so these postings give the AI less to work with. | [Terms of service](https://developer.adzuna.com/docs/terms_of_service): every displayed ad must be labelled "Adzuna" with a link to Adzuna's website. Free use covers personal job search and personal or academic research; commercial use needs a licence. |
| [Arbeitnow API](https://www.arbeitnow.com/blog/job-board-api) | no key; downloads the 3 newest pages (900 jobs) and keeps titles matching each role's keywords. Mostly jobs in Germany and Europe. | The API asks you not to abuse it and to link back to arbeitnow.com; commercial use needs an agreement. |

How the import works: 8 role searches (junior frontend, MERN, React Native, data analyst intern, machine learning intern, Node.js backend, QA automation, DevOps intern), up to 30 postings per role and source. HTML is removed from descriptions, postings with under 300 characters of description are skipped, and a posting already saved (same `source` + `externalId`, enforced by a unique index) is skipped. The script pauses 1.5 s between API calls and stops at once if an API answers 429 (too many requests). `npm run seed` only replaces the practice jobs and keeps imported postings.

Attribution: wherever an imported job is shown (Target job list and form, Results, Dashboard, History, PDF report, email) the app shows "Source: <name>" linked to the job site, plus a link to the original posting (`target="_blank" rel="noopener noreferrer"`). Analyses copy the source and link, so they still show it if the posting is later removed.

## Deploying to Vercel (one project)

1. Push the repo to GitHub.
2. In Vercel: **Add New → Project → Import** the repo. Leave Framework Preset as **Other**. `vercel.json` already sets the build command, the output folder (`client/dist`), the `/api` rewrites and `maxDuration: 60`.
3. Add every environment variable from the table above (Production and Preview).
4. In Atlas → **Network Access**, allow `0.0.0.0/0`, because Vercel's IP addresses change.
5. Deploy, then run `npm run seed` locally with `MONGODB_URI` pointing at the production database.
6. Open `https://<your-app>.vercel.app/status`. It should say "Database: connected".

Serverless rules this code follows: no files written to disk (uploads stay in memory, the PDF is built in memory), the Mongo connection is reused, the email is awaited before replying, and uploads are limited to 4 MB (Vercel's request limit is 4.5 MB).

## Limitations

- **Scanned or image-only PDFs are not supported** (no OCR). Neither is DOCX. Paste the text instead.
- **No live job boards**: the student pastes a job description or uses one of the 8 sample postings.
- **The AI can misclassify unusual wording** (e.g. a skill described without its usual name). The student can check the evidence for every decision, and the score formula itself is fixed and repeatable.
- Skill matching against the catalog uses names plus an alias list (`skill-aliases.json`). A gap with an unusual name gets a labelled search link instead of a course.
- The login rate limit is per serverless instance, so it is a basic protection only.
- Free Gemini quota is limited, so `DAILY_ANALYSIS_LIMIT` keeps usage low.
- Out of scope: employer accounts, payments, OAuth/SSO, URL import.

## Security

See [docs/SECURITY.md](docs/SECURITY.md): bcrypt, JWT, ownership checks, helmet, CORS allow-list, rate limiting, NoSQL-injection protection, XSS escaping, upload limits, and prompt-injection defences, each mapped to the OWASP Top 10.
