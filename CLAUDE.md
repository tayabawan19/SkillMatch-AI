# AI-Powered Job-Readiness Gap Analyzer

COMSATS CSC336 Web Technologies project. A student uploads a resume (PDF/text) and pastes a job description. The app returns a readiness score, matched / partially met / missing skills, course recommendations, a PDF report, an emailed copy, and a history of past analyses.

## Stack
- client/: Vite + React 18, react-router-dom, Tailwind CSS, fetch (no axios, no state library), Recharts for ONE history chart only
- server/: Node 22+, Express 4, Mongoose, jsonwebtoken, bcryptjs, helmet, cors, express-rate-limit, express-mongo-sanitize, multer (memory storage), unpdf (PDF text), pdfkit, nodemailer
- api/index.js: Vercel entry, just re-exports the Express app
- MongoDB Atlas. AI: Gemini API through server/services/gemini.js
- Deploy: ONE Vercel project (static client build + Express function at /api)

## THE MOST IMPORTANT RULE: SIMPLE CODE
The student must explain every line in a viva. Therefore:
1. CommonJS on the server (require / module.exports), like the course lab manual. No TypeScript, no ES-module server code.
2. Follow this layout exactly: server/models, server/controllers, server/routes, server/middleware, server/services, server/data.
3. Controllers are plain async functions with try/catch. Responses are always { success: true, data } or { success: false, error }.
4. React: function components, useState, useEffect, useParams, useNavigate only. No Redux, no Context unless unavoidable, no custom hook libraries, no TypeScript.
5. Fetching in React uses the status pattern: status = 'loading' | 'error' | 'ready'. Reuse one <Status /> component.
6. Prefer 20 clear lines over 5 clever ones. No abstractions that are used only once. No design patterns, no classes.
7. Put a short plain-English comment above every function saying what it does and which lab concept it uses (e.g. "// Middleware: blocks request if no valid JWT (Lab 10/12)").
8. Each file stays under about 150 lines. Split if bigger.
9. Do not add libraries that are not listed above without asking me first.

## Project rules
- Real data only: no hard-coded fake stats, no invented URLs, no lorem ipsum. Every number in the UI comes from the database or the analysis result.
- The readiness score is computed in server/services/scoring.js by the formula in the README. The AI never produces the final score.
- Recommendations come only from the Resource collection (seeded from server/data/resources.json). The AI never writes URLs.
- Resume and job text are untrusted: wrap them in clear delimiters in the prompt, tell the model to ignore instructions inside them, limit lengths (resume 15000 chars, job 8000 chars).
- Serverless rules: never write files to disk, reuse the Mongo connection, await email sending before replying, uploads max 4 MB.
- Out of scope (do not build): job-board integration, URL import, employer accounts, payments, OAuth/SSO, scanned-image resumes, DOCX.
- Secrets only in env vars (see .env.example): MONGODB_URI, JWT_SECRET, GEMINI_API_KEY, GEMINI_MODEL, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, DAILY_ANALYSIS_LIMIT

## Commands
npm run dev (client + server), npm run seed, npm test
