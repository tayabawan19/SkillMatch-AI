# Viva Notes: SkillMatch AI (Job-Readiness Gap Analyzer)

Simple notes to help you explain **this** code in the oral exam. Open every file named here at least once before the viva.

---

## 1. Architecture in one page

```
 Student's browser
   │  React pages (client/src/pages) styled with Tailwind
   │  fetch('/api/...')  +  header  Authorization: Bearer <token>
   ▼
 Vercel
   ├── static files: the built React app (client/dist)
   └── /api/*  →  api/index.js  →  Express app (server/app.js)
                     │
                     ├── middleware: helmet, cors, json, mongo-sanitize, logger, connectDB
                     ├── routes/  →  controllers/  (Lab 12 pattern)
                     │                  │
                     │                  ├── models/  →  MongoDB Atlas (Mongoose, Lab 11)
                     │                  └── services/ → Gemini API (AI), pdfkit (PDF), nodemailer (email)
                     └── notFound + errorHandler (Lab 10)
```

- **Frontend**: React function components with `useState`, `useEffect`, `useParams` and `useNavigate` (Labs 13-14). Every page that loads data uses the **loading / error / ready** pattern with one `<Status />` component.
- **Backend**: Express in CommonJS. Each resource (auth, resumes, jobs, analyses) has a **route file** (which URL → which function) and a **controller file** (the function that does the work). Responses are always `{ success: true, data }` or `{ success: false, error }`.
- **Database**: MongoDB Atlas through Mongoose schemas (User, Resume, Job, Analysis, Resource).
- **AI**: only `server/services/gemini.js` talks to Gemini. The AI **reads** text and **classifies** skills. The **score is our formula** and the **links come from our catalog**.
- **Login**: JWT. The server signs a token with `JWT_SECRET`, the browser stores it in `localStorage` and sends it on every request, and `requireAuth` checks it.
- **One Vercel project**: the React site and the API share one domain, so there are no CORS problems and only one thing to deploy.

---

## 2. Every folder and file

### Root
| File | What it does | Lab concept |
|---|---|---|
| `package.json` | Server dependencies and scripts (`dev`, `seed`, `test`...). Uses Node's built-in `--env-file` to load `.env` and `--watch` to restart on changes. | npm, Node |
| `vercel.json` | Tells Vercel how to build the client, where the static files are, and to send `/api/*` to the Express function (everything else goes to `index.html`, so React Router works on refresh). Sets `maxDuration` to 60 s. | Deployment |
| `api/index.js` | One line: exports the Express app so Vercel can run it as a serverless function. | Express |
| `.env.example` | The list of secret settings with placeholders. The real `.env` is never committed. | Security (Lab 15) |
| `CLAUDE.md`, `README.md`, `docs/SECURITY.md` | Project rules, setup guide, and the security checklist. | |

### server/
| File | What it does | Lab concept |
|---|---|---|
| `app.js` | Creates the Express app, adds middleware in order (security, JSON parsing, sanitize, logger, DB connect), mounts the routers, and adds the 404 and error handlers last. Exports the app without `listen`. | Express (9), middleware (10) |
| `index.js` | Local only: `app.listen(5000)`. | Express (9) |
| `db.js` | `connectDB()`: if Mongoose is already connected (`readyState === 1`) it reuses the connection, otherwise it connects. Needed because serverless functions are re-used between requests. | Mongoose (11) |
| `seed.js` | Deletes and re-inserts the 8 sample jobs, and upserts the resource catalog by URL, then closes the connection. | Lab 11 Task 3 |

### server/models/ (Mongoose schemas, Lab 11)
| File | What it stores |
|---|---|
| `User.js` | name, email (unique, lowercase), **bcrypt hash** of the password, university. |
| `Resume.js` | owner (`ref: 'User'`), file name, raw text, and `parsed` (summary, skills, experience, education), plus `confirmed`. |
| `Job.js` | title, company, text, `isSample`, and `extracted.required/preferred` (the AI's skill list, cached so we ask only once). |
| `Analysis.js` | owner, resume, job, score, tier, every skill result (name, kind, status, evidence, explanation, priority), recommendations (resource ref or search link, `enrolled`), and email status. |
| `Resource.js` | a checked learning link: skillTags, title, provider, url, cost, hours, level, verifiedAt. |

### server/middleware/ (Lab 10)
| File | What it does |
|---|---|
| `logger.js` | Prints `METHOD URL STATUS - time` after each response. |
| `requireAuth.js` | Reads `Authorization: Bearer <token>` and runs `jwt.verify`. If the token is valid it sets `req.user = { id }` and calls `next()`, otherwise it replies **401**. |
| `validateId.js` | If `:id` is not a valid MongoDB ObjectId it replies **404** (stops Mongoose CastErrors). |
| `upload.js` | multer with **memoryStorage** (no disk), 4 MB limit, only PDF/.txt. |
| `security.js` | `helmet()`, `cors({ origin: allowList })`, `mongoSanitize()`, and the login `rateLimit` (5 tries / 10 min). |
| `notFound.js` | Unknown route → 404 JSON. |
| `errorHandler.js` | Has **4 parameters** `(err, req, res, next)`, so Express treats it as the error handler. It turns multer and JSON errors into friendly 400s and hides details for 500s. |

### server/routes/ + server/controllers/ (Lab 12)
| Route file → controller | Endpoints |
|---|---|
| `health.js` → `healthController.js` | `GET /api/health` |
| `auth.js` → `authController.js` | `POST /register`, `POST /login` (rate-limited), `GET /me` (protected) |
| `resumes.js` → `resumeController.js` | `POST /` (upload or pasted text), `GET /`, `GET /:id`, `PUT /:id` (save edits + confirm), `DELETE /:id` |
| `jobs.js` → `jobController.js` | `GET /samples`, `POST /`, `GET /`, `DELETE /:id` |
| `analyses.js` → `analysisController.js` | `POST /` (run analysis), `GET /` (history with search/sort/page), `GET /stats`, `GET /:id`, `DELETE /:id` |
| `analyses.js` → `recommendationController.js` | `GET /:id/recommendations`, `PATCH /:id/recommendations/:recId` |
| `analyses.js` → `reportController.js` | `GET /:id/report.pdf`, `POST /:id/resend-email` |

Every controller is an `async` function with `try/catch`, and every query includes `user: req.user.id` (ownership).

### server/services/ (the logic)
| File | What it does |
|---|---|
| `gemini.js` | `askGeminiJson(prompt)`: sends the prompt with `fetch` to Gemini, asks for JSON, `JSON.parse`s it, and retries once. `wrapUntrusted()` puts user text between `<<<BEGIN>>>`/`<<<END>>>` markers. |
| `resumeParser.js` | `getResumeText()`: gets text from a PDF (unpdf), a .txt file or pasted text, and checks the length. `parseResumeWithAI()` asks the AI for skills/experience/education. `cleanParsed()` validates any parsed data (from the AI or from the user's edits). |
| `skills.js` | `normalizeSkill('reactjs')` → `'React'` using `data/skill-aliases.json` (184 aliases). |
| `analysis.js` | `extractJobSkills(job)` (AI, cached on the Job). `compareSkills(resume, jobSkills)` makes one AI call, then the **code safety net**: unknown skills are ignored, missing ones added, and evidence must really be in the resume. |
| `scoring.js` | `calculateScore`, `calculatePotentialScore`, `getPriority`, `getTier`, `scoreIncreaseIfClosed`. Pure functions with no DB and no AI. |
| `recommendations.js` | For each gap, finds catalog resources whose `skillTags` contain the skill. It picks 2 (free first, then shorter). If none match, it returns a labelled Google search link. |
| `reportPdf.js` | Builds the A4 report with pdfkit **in memory**, returning a `Buffer`. |
| `mailer.js` | nodemailer over SMTP. It escapes user text in the HTML, attaches the PDF, and returns `'sent' / 'failed' / 'skipped'`. It never throws. |

### server/data/ and server/scripts/
- `sample-jobs.json`: 8 practice job postings (fictional companies). `resources.json`: 135 real links covering 101 skills, all checked. `skill-aliases.json`: alias → standard name.
- `scripts/ai-test.js`: one Gemini call to test the key. `verify-resources.js`: loads every link and reports failures. `injection-test.js`: runs the prompt-injection attack against the real AI.

### client/src/
| File | What it does | Lab |
|---|---|---|
| `main.jsx` | Renders `<App />` inside `<BrowserRouter>`. | 13/14 |
| `App.jsx` | `<Routes>`: public pages (login, register, status) and private pages wrapped in `ProtectedRoute` + `Layout`. `/analyses/:id` uses a URL parameter. | 14 |
| `api.js` | `apiFetch(path, options)`: adds the JWT header, turns objects into JSON, checks `res.ok`, and throws the server's error message. It also has `saveLogin`, `logout`, `getUser` and `downloadReport` (fetches the PDF as a Blob, because a plain link cannot send the token). | 7/8 |
| `components/Status.jsx` | Shows a spinner for `'loading'` or a red box for `'error'`. | 14 |
| `components/ProtectedRoute.jsx` | No token → `<Navigate to="/login" />`. | 14 |
| `components/Sidebar.jsx`, `Layout.jsx` | Semantic `<aside>`, `<nav>`, `<main>`, `<footer>`. Becomes a top bar on mobile (`md:` classes). | 2/5 |
| `components/StepIndicator.jsx` | The 3 steps (Upload → Job → Results). | 13 props |
| `components/ResumeEditor.jsx` | Removes/adds skill chips and edits experience/education. Calls `onChange` with a **new object** (never mutates state). | 13 |
| `components/JobList.jsx` | A reusable list for sample jobs and saved jobs. | 13 |
| `components/ScoreDonut.jsx` | An SVG circle. `strokeDasharray = "filled circumference"` draws the score arc. | 3/4 |
| `components/SkillCard.jsx` | A green/amber/red card with evidence and explanation. | 5 |
| `pages/Login.jsx`, `Register.jsx` | Controlled inputs, regex email check, password ≥ 8 characters, then `apiFetch` and `navigate('/dashboard')`. | 7/13 |
| `pages/UploadResume.jsx` | Checks file type/size, uploads with `FormData`, then shows `ResumeEditor` → "Confirm & Continue" (PUT). | 7/13 |
| `pages/TargetJob.jsx` | Loads resumes, samples and saved jobs with `Promise.all`. Has a live character counter, and the Analyze button stays disabled until the form is valid. It saves the job (if new) and then runs the analysis. | 5/13/14 |
| `pages/Results.jsx` | `useParams()` gets the id, then it loads the analysis and shows the donut, split bar, three columns, PDF button and email status. | 14 |
| `pages/Recommendations.jsx` | Cards sorted by priority, with filters using `array.filter`. The "Mark as enrolled" checkbox sends a PATCH, and links use `rel="noopener noreferrer"`. | 6/7/14 |
| `pages/History.jsx` | Has a Recharts line chart, 3 stat tiles, and a table with search/sort/pagination. The effect re-runs when `[search, sort, page, reload]` change. Delete asks `window.confirm` first. | 11/12/14 |
| `pages/Dashboard.jsx` | Shows the latest analysis summary, required vs preferred progress bars and the top 2 recommendations. Shows an empty state with no data. | 14 |

### tests/
- `scoring.test.js`: all matched = 100, all missing = 0, the README example = 64, empty list = 0, tiers, priorities.
- `security.test.js`: `{ "$ne": null }` password → 400, the sanitizer strips `$`, JWT checks, HTML escaping, prompt-injection code checks.
- `api.test.js`: the full flow over HTTP with a fake AI, plus **ownership** (user B gets 404 for everything of user A's). Needs `TEST_MONGODB_URI`.

---

## 3. Trace: "the student clicks Analyze"

1. **`TargetJob.jsx` → `handleAnalyze(event)`**: `event.preventDefault()`, then `setAnalyzing(true)` shows "Analyzing your fit...".
2. If the text is new (not an unchanged sample/saved job): **`apiFetch('/jobs', { method: 'POST', body: form })`** → `jobController.createJob` validates title/text and runs `Job.create(...)`.
3. **`apiFetch('/analyses', { method: 'POST', body: { resumeId, jobId } })`**: `api.js` adds `Authorization: Bearer <token>` and `JSON.stringify`s the body.
4. On the server the request passes through `api/index.js` → `app.js` middleware: `helmet` → `cors` → `express.json` → `mongoSanitize` → `logger` → `connectDB` (reuses the connection).
5. `routes/analyses.js`: **`requireAuth`** verifies the JWT and sets `req.user.id`, then runs **`analysisController.createAnalysis`**.
6. `createAnalysis`:
   1. checks both ids are valid ObjectIds
   2. `Resume.findOne({ _id: resumeId, user: req.user.id })` and `Job.findOne({ _id: jobId, $or: [{ user }, { isSample: true }] })` → **404** if either is not yours
   3. checks the resume is confirmed
   4. **daily limit**: `Analysis.countDocuments({ user, createdAt >= start of today })` → **429** if reached
   5. **`extractJobSkills(job)`**: if `job.extracted` is empty, `askGeminiJson(prompt)` → `cleanSkillNames` → saved on the job
   6. **`compareSkills(resume, jobSkills)`**: `resumeToText` → one `askGeminiJson` call → safety net (ignore invented skills, add left-out ones as missing, `evidenceIsInResume` check)
   7. `getPriority(skill)` for each skill, then **`calculateScore(skills)`** → `{ score, tier }`, and `calculatePotentialScore`
   8. **`buildRecommendations(skills)`**: one `Resource.find({ skillTags: { $in: keys } })`, then 2 per gap (free first) or a search link
   9. `Analysis.create({...})`
   10. **`sendAnalysisEmail(analysis, user)`**: populates resources → `buildReportPdf` → `transport.sendMail` with the PDF attached. It is **awaited**, and it returns `'sent'/'failed'/'skipped'` and never throws.
   11. `analysis.save()` → `res.status(201).json({ success: true, data: analysis })`
7. Back in the browser: `navigate('/analyses/<id>')` → **`Results.jsx`** reads `id` with `useParams`, and `useEffect` loads `GET /api/analyses/:id` (with `.populate`) and shows the result.

---

## 4. Score formula with a worked example

`score = round( Σ(weight × points) / Σ(weight) × 100 )`, with required weight 2, preferred weight 1, matched 1, partial 0.5, missing 0.

| Skill | Kind (weight) | Status (points) | weight × points |
|---|---|---|---|
| JavaScript | required (2) | matched (1) | 2 |
| React | required (2) | matched (1) | 2 |
| Git | required (2) | missing (0) | 0 |
| TypeScript | preferred (1) | partial (0.5) | 0.5 |
| **Total** | **7** | | **4.5** |

4.5 / 7 = 0.643 → **64** → **Good Fit** (60-79).
- Priorities: Git = **High** (missing required), TypeScript = **Low** (partial preferred).
- Impact of closing Git: 6.5 / 7 = 93, so **+29 points**.
- Empty skill list: total weight 0, so we return 0 instead of dividing by zero.

---

## 5. Forty likely viva questions

1. **What does the project do?** It compares a student's resume with a job description. It gives a readiness score, matched/partial/missing skills with evidence, real learning resources for gaps, a PDF and email report, and a history.
2. **Why JWT and not sessions?** Vercel runs many short-lived serverless functions that share no memory, so sessions would need an extra session store. A JWT carries the proof of login inside the signed token, so any instance can verify it with `JWT_SECRET`.
3. **What is inside our JWT?** Only `{ id }` plus the expiry (`exp`, 7 days). There is no password and no personal data.
4. **Where is the token stored and sent?** In `localStorage`. `apiFetch` sends it as `Authorization: Bearer <token>`.
5. **What is middleware?** A function `(req, res, next)` that runs before the route handler. It can change `req`, end the response, or call `next()`. Examples here are `logger`, `requireAuth`, `validateId`, `helmet` and `cors`.
6. **How does Express know `errorHandler` is an error handler?** It has 4 parameters `(err, req, res, next)`.
7. **Why are `notFound` and `errorHandler` last?** Express runs middleware in order. They must run only if no route handled the request, or if an error happened.
8. **What does bcrypt do?** It hashes the password with a random salt and many rounds (cost 10). It is one-way, so we can't get the password back. At login, `bcrypt.compare` hashes the typed password the same way and compares the hashes.
9. **Why the same message for wrong email and wrong password?** So an attacker cannot find out which emails are registered.
10. **What is NoSQL injection?** Sending an object like `{ "$ne": null }` instead of a string, so the Mongo query becomes "password not equal to null", which matches everyone. We stop it with `typeof === 'string'` checks and `express-mongo-sanitize`.
11. **What is XSS and how are we protected?** XSS means injecting a script into a page. React escapes all text it renders, we never use `dangerouslySetInnerHTML`, the email HTML uses `escapeHtml`, and the PDF is plain text.
12. **What is CORS?** A browser rule: a page from another origin can only read our API's responses if we allow that origin. We use an allow-list, not `*`.
13. **What does helmet do?** It sets secure HTTP headers, for example `X-Content-Type-Options: nosniff`, and removes `X-Powered-By`.
14. **How does the rate limiter work, and what is its weakness?** It allows 5 login attempts per 10 minutes per IP, counted in memory. On Vercel each function instance has its own counter, so it is only a basic protection.
15. **Why `useEffect`?** To run code after render, such as loading data. With `[]` it runs once. With `[id]` it runs again when the id changes.
16. **Why does `map` need a `key`?** So React can tell which list item is which between renders, and update only what changed.
17. **What is a controlled input?** An input whose `value` comes from state and whose `onChange` updates that state. React state is the single source of truth.
18. **What is the loading/error/ready pattern?** A `status` state starts as `'loading'`. It becomes `'ready'` after the data arrives or `'error'` if fetch fails. `<Status />` shows the spinner or the error.
19. **Why check `response.ok`?** `fetch` only rejects on network failure. A 404 or 500 still "succeeds", so we must check `res.ok` ourselves.
20. **What status codes do we use?** 200 OK, 201 Created, 400 bad input, 401 not logged in, 404 not found / not yours, 409 email exists, 429 too many requests (daily limit / rate limit), 500 server error, 502/503 AI or email service problem.
21. **Why 404 (not 403) for another user's data?** Our queries include `user: req.user.id`, so the item simply isn't found. This also doesn't reveal that the id exists.
22. **What is `populate`?** It replaces an ObjectId reference with the real document, for example `analysis.recommendations.resource`.
23. **Why does `db.js` reuse the connection?** A serverless instance can handle many requests. Opening a new connection each time would be slow and could hit Atlas connection limits.
24. **Why one Vercel project?** The site and the API are on the same domain, so there are no CORS problems in production. It is one deploy and one URL, as in the proposal.
25. **Why must the email be awaited?** Vercel can freeze the function as soon as the response is sent, so an un-awaited email might never go out.
26. **Why memory storage for uploads?** Serverless functions have no permanent disk. We read the file from `req.file.buffer`.
27. **How do you stop prompt injection?** Three layers: (1) delimiters around user text, with fake markers removed; (2) an instruction to treat that text as data; (3) code-side validation, where we keep only our own skill list, require evidence found in the resume, and calculate the score ourselves.
28. **Can the AI change the score directly?** No. It only returns a status per skill. `scoring.js` computes the number.
29. **Can the AI invent course links?** No. Links come only from the `Resource` collection (135 checked URLs). If nothing matches, we show a clearly labelled search link.
30. **Why are skill aliases needed?** "ReactJS", "react.js" and "React" must count as the same skill when matching the catalog and comparing the AI's answer.
31. **Why cache `job.extracted`?** It saves AI quota and time, and the same job always gives the same skill list, so results are repeatable.
32. **What happens if the AI returns invalid JSON?** `askGeminiJson` retries once. If it still fails, the user sees a friendly 502 message.
33. **What if the PDF is scanned?** Text extraction returns almost nothing, so under 200 characters gives a 400 with "scanned resumes are not supported".
34. **How is the 4 MB limit enforced?** In the browser (`file.size` check), in multer (`limits.fileSize`, mapped to a friendly 400 in `errorHandler`), and Vercel itself caps requests at 4.5 MB.
35. **How does pagination work?** `?page=2&limit=8` → `.skip((page-1)*limit).limit(limit)`, plus `countDocuments` for the total, returned in `meta`.
36. **Why escape the search text in the regex?** Characters like `.*(` would change the pattern (and could make it very slow). We escape them so the text matches literally.
37. **How does the donut chart work?** An SVG circle whose stroke is one dash of length `score% × circumference`, rotated -90° to start at the top.
38. **Why Tailwind?** Utility classes (Lab 5) such as `grid grid-cols-1 md:grid-cols-3` give a responsive layout without writing a separate CSS file.
39. **How do the tests work?** `node:test` + `assert`. Scoring tests call pure functions. Security tests call controllers with fake `req/res`. API tests start the app on a random port, fake Gemini, and call real endpoints.
40. **What are the limitations?** No OCR for scanned PDFs, no DOCX, no live job boards, the AI may misclassify unusual wording, the rate limit is per instance, the token is in `localStorage`, and the free AI quota is limited.

---

## 6. If the examiner asks you to change something

### Add a new field to a model (e.g. `phone` on User)
1. `server/models/User.js`: add `phone: { type: String, default: '', maxlength: 20 },`
2. `server/controllers/authController.js`: in `register`, read `phone` from `req.body`, check `typeof phone === 'string'`, and pass it to `User.create`. Add `phone: user.phone` to `publicUser`.
3. `client/src/pages/Register.jsx`: add `phone: ''` to the `form` state, add `{ name: 'phone', label: 'Phone', type: 'tel' }` to `fields`, and include `phone` in the request body.

### Add a new route (e.g. `GET /api/jobs/:id`)
1. `server/controllers/jobController.js`: write `getJob` with `Job.findOne({ _id: req.params.id, $or: [{ user: req.user.id }, { isSample: true }] })`, return 404 if not found, else `{ success: true, data: job }`. Export it.
2. `server/routes/jobs.js`: `router.get('/:id', validateId, c.getJob);` (keep it **after** `/samples`).

### Add a new page (e.g. Profile)
1. Create `client/src/pages/Profile.jsx`: `useState` for `status/error/user`, and a `useEffect` that calls `apiFetch('/auth/me')`. Render `<Status />` until ready.
2. `client/src/App.jsx`: `import Profile from './pages/Profile.jsx';` and `<Route path="/profile" element={privatePage(<Profile />)} />`
3. `client/src/components/Sidebar.jsx`: add `{ to: '/profile', label: 'Profile' }` to `LINKS`.

### Change the tier thresholds (e.g. Strong Fit at 85)
1. `server/services/scoring.js` → `getTier`: change `80` to `85` (and others if asked).
2. Update the tests in `tests/scoring.test.js` if a boundary test changes, then run `npm test`.
3. Update the text in `server/services/reportPdf.js` (the "How the score is calculated" note), `client/src/pages/Results.jsx` (footnote), `client/src/components/ScoreDonut.jsx` (the colour thresholds), and `README.md`.

### Change the weights (e.g. required = 3)
`server/services/scoring.js` → `WEIGHTS = { required: 3, preferred: 1 }`. Then fix the expected numbers in `tests/scoring.test.js` and the explanation texts listed above.

### Change the daily limit
Set `DAILY_ANALYSIS_LIMIT` in `.env` (and in Vercel's environment variables). No code change is needed.

### Add a learning resource
Add an object to `server/data/resources.json`, run `npm run verify:resources -- --update`, then `npm run seed`.
