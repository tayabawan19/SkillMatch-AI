// Service: gets text out of a resume file and asks the AI to turn it into structured data.
// unpdf reads text from PDFs and is made for serverless platforms like Vercel.
// (We first used pdf-parse, but its old bundled PDF engine crashes on current Node versions.)
const { askGeminiJson, wrapUntrusted, UNTRUSTED_RULE } = require('./gemini');
const { normalizeSkill } = require('./skills');

const MAX_RESUME_CHARS = 15000;
const MIN_RESUME_CHARS = 200;

// Helper: makes an error that carries an HTTP status for the controller.
function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Returns the resume text from an uploaded file (PDF or .txt) or from pasted text.
async function getResumeText(file, pastedText) {
  let text = '';
  if (file) {
    if (file.mimetype === 'application/pdf') {
      // A real PDF always starts with the bytes "%PDF".
      if (file.buffer.subarray(0, 4).toString() !== '%PDF') throw httpError(400, 'This file is not a valid PDF.');
      try {
        // unpdf is an ES module, so it is loaded with import() instead of require() (Vercel needs this).
        const { extractText, getDocumentProxy } = await import('unpdf');
        const pdf = await getDocumentProxy(new Uint8Array(file.buffer));
        const result = await extractText(pdf, { mergePages: true }); // all pages as one string
        text = result.text;
      } catch (err) {
        throw httpError(400, 'Could not read this PDF. Try another file or paste the text instead.');
      }
    } else {
      text = file.buffer.toString('utf8');
    }
  } else if (typeof pastedText === 'string') {
    text = pastedText;
  } else {
    throw httpError(400, 'Please upload a PDF/.txt file or paste your resume text.');
  }

  text = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length < MIN_RESUME_CHARS) {
    throw httpError(400, 'We could only read a little text from this resume. Scanned or image-only resumes are not supported. Please upload a text-based PDF or paste the text.');
  }
  return text.slice(0, MAX_RESUME_CHARS);
}

// Helper: returns a trimmed string no longer than max characters (anything else becomes '').
function cleanText(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

// Checks and cleans parsed resume data, whether it came from the AI or from the user's edits.
// Only known fields are kept, lengths are limited, and duplicate skills are removed.
function cleanParsed(data) {
  const input = data && typeof data === 'object' ? data : {};
  const seen = new Set();
  const skills = [];
  for (const skill of Array.isArray(input.skills) ? input.skills : []) {
    const name = normalizeSkill(cleanText(skill && skill.name, 60));
    const key = name.toLowerCase();
    if (name && !seen.has(key)) {
      seen.add(key);
      skills.push({ name, category: cleanText(skill.category, 40), evidence: cleanText(skill.evidence, 200) });
    }
  }
  const experience = (Array.isArray(input.experience) ? input.experience : []).slice(0, 15).map((item) => ({
    title: cleanText(item && item.title, 120),
    org: cleanText(item && item.org, 120),
    duration: cleanText(item && item.duration, 60),
    description: cleanText(item && item.description, 1500),
  }));
  const education = (Array.isArray(input.education) ? input.education : []).slice(0, 10).map((item) => ({
    degree: cleanText(item && item.degree, 150),
    institution: cleanText(item && item.institution, 150),
    period: cleanText(item && item.period, 60),
  }));
  return { summary: cleanText(input.summary, 1000), skills: skills.slice(0, 80), experience, education };
}

// Sends the resume text to Gemini and returns cleaned structured data.
async function parseResumeWithAI(text) {
  const prompt = `You extract structured information from a student's resume.
${UNTRUSTED_RULE}

Rules:
- Only extract what is explicitly written in the resume. Never guess or add skills that are not written.
- "evidence" is a short phrase (max 15 words) copied from the resume that shows the skill.
- "category" is one of: Language, Frontend, Backend, Database, DevOps, Cloud, Data, AI/ML, Mobile, Testing, Tool, Soft Skill, Other.
- No duplicate skills. Use common spellings (e.g. "React", "Node.js").
- Use empty strings for unknown fields.

Return JSON in exactly this shape:
{"summary": "2-3 sentence factual summary",
 "skills": [{"name": "", "category": "", "evidence": ""}],
 "experience": [{"title": "", "org": "", "duration": "", "description": ""}],
 "education": [{"degree": "", "institution": "", "period": ""}]}

${wrapUntrusted('RESUME', text)}`;

  const answer = await askGeminiJson(prompt);
  return cleanParsed(answer);
}

module.exports = { getResumeText, parseResumeWithAI, cleanParsed };
