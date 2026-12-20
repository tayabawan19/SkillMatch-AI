// Service: the AI part of an analysis. (1) find the skills a job asks for, (2) compare them with the resume.
const { askGeminiJson, wrapUntrusted, UNTRUSTED_RULE } = require('./gemini');
const { cleanSkillNames, skillKey } = require('./skills');

const MAX_JOB_SKILLS = 25;
const STATUSES = ['matched', 'partial', 'missing'];

// Step 1: returns { required: [...], preferred: [...] } for a job.
// The AI is asked only once per job; the result is saved on the Job document and reused next time.
async function extractJobSkills(job) {
  if (job.extracted.required.length + job.extracted.preferred.length > 0) {
    return { required: job.extracted.required, preferred: job.extracted.preferred };
  }

  const prompt = `You read job descriptions and list the skills they ask for.
${UNTRUSTED_RULE}

Rules:
- "required": skills listed as requirements / must-have. "preferred": nice-to-have / bonus / plus.
- Use short standard skill names (e.g. "React", "Node.js", "SQL", "Communication"). One skill per item.
- Only skills that are written in the job description. Maximum ${MAX_JOB_SKILLS} skills in total.

Return JSON exactly like: {"required": ["skill"], "preferred": ["skill"]}

${wrapUntrusted('JOB DESCRIPTION', `${job.title}\n${job.text}`)}`;

  const answer = await askGeminiJson(prompt);
  const required = cleanSkillNames(Array.isArray(answer.required) ? answer.required : []);
  const requiredKeys = required.map((name) => name.toLowerCase());
  // A skill cannot be both required and preferred: required wins.
  const preferred = cleanSkillNames(Array.isArray(answer.preferred) ? answer.preferred : [])
    .filter((name) => !requiredKeys.includes(name.toLowerCase()));

  job.extracted.required = required.slice(0, MAX_JOB_SKILLS);
  job.extracted.preferred = preferred.slice(0, MAX_JOB_SKILLS - job.extracted.required.length);
  await job.save();
  return { required: job.extracted.required, preferred: job.extracted.preferred };
}

// Turns the student's confirmed resume data into plain text for the AI prompt.
function resumeToText(resume) {
  const p = resume.parsed;
  const lines = [`SUMMARY: ${p.summary}`, 'SKILLS:'];
  p.skills.forEach((s) => lines.push(`- ${s.name}${s.evidence ? ` (${s.evidence})` : ''}`));
  lines.push('EXPERIENCE:');
  p.experience.forEach((e) => lines.push(`- ${e.title} at ${e.org} (${e.duration}): ${e.description}`));
  lines.push('EDUCATION:');
  p.education.forEach((e) => lines.push(`- ${e.degree}, ${e.institution} (${e.period})`));
  return lines.join('\n');
}

// Safety check: is the AI's evidence phrase really in the resume? At least 60% of its words must appear.
function evidenceIsInResume(evidence, resumeText) {
  const words = evidence.toLowerCase().match(/[a-z0-9+#.]{3,}/g) || [];
  if (words.length === 0) return false;
  const text = resumeText.toLowerCase();
  const found = words.filter((word) => text.includes(word)).length;
  return found / words.length >= 0.6;
}

// Step 2: ONE AI call that decides matched / partial / missing for every job skill.
// Returns [{ name, kind, status, evidence, explanation }] in the same order as the job skills.
async function compareSkills(resume, jobSkills) {
  const resumeText = resumeToText(resume);
  const wanted = [
    ...jobSkills.required.map((name) => ({ name, kind: 'required' })),
    ...jobSkills.preferred.map((name) => ({ name, kind: 'preferred' })),
  ];
  if (wanted.length === 0) return [];

  const prompt = `You compare a student's resume with a list of job skills.
${UNTRUSTED_RULE}

For EVERY skill in the list decide:
- "matched": the resume shows clear evidence of this skill (used in a project, job or course with real work).
- "partial": only shallow or related evidence (e.g. only a course, or a similar tool such as MySQL for PostgreSQL).
- "missing": no evidence.
Equivalent wording counts (e.g. "RESTful services" = "REST APIs"). Do not assume skills that are not written.
"evidence": a short phrase copied from the resume (max 15 words), or "" if missing.
"explanation": one plain sentence explaining the decision.

Job skills: ${JSON.stringify(wanted.map((s) => s.name))}

Return JSON exactly like: {"skills": [{"name": "", "status": "matched|partial|missing", "evidence": "", "explanation": ""}]}

${wrapUntrusted('RESUME', resumeText)}`;

  const answer = await askGeminiJson(prompt);
  const aiList = Array.isArray(answer.skills) ? answer.skills : [];

  // Safety net in code: we start from OUR skill list, so skills the AI invented are ignored
  // and skills the AI left out become "missing".
  return wanted.map((skill) => {
    const ai = aiList.find((item) => item && skillKey(item.name) === skillKey(skill.name));
    let status = ai && STATUSES.includes(ai.status) ? ai.status : 'missing';
    let evidence = ai && typeof ai.evidence === 'string' ? ai.evidence.trim().slice(0, 200) : '';
    let explanation = ai && typeof ai.explanation === 'string' ? ai.explanation.trim().slice(0, 300) : '';

    if (!ai) explanation = 'Not found in your resume.';
    // A match without real evidence from the resume is not trusted.
    if (status !== 'missing' && !evidenceIsInResume(evidence, resumeText)) {
      status = 'missing';
      explanation = 'No clear evidence of this skill was found in your resume.';
    }
    if (status === 'missing') evidence = '';
    return { name: skill.name, kind: skill.kind, status, evidence, explanation };
  });
}

module.exports = { extractJobSkills, compareSkills, resumeToText, evidenceIsInResume };
