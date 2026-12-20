// End-to-end API test: register -> resume -> job -> analysis -> recommendations -> PDF -> history,
// plus the OWNERSHIP test (user B must not see user A's data).
// Needs a throwaway database: set TEST_MONGODB_URI (never your production database).
// Gemini is faked, so this uses no AI quota.  Run: npm test
const test = require('node:test');
const assert = require('node:assert');

const TEST_DB = process.env.TEST_MONGODB_URI;
const skip = TEST_DB ? false : 'set TEST_MONGODB_URI to run the API tests';

// Fake Gemini replies, chosen by looking at which prompt was sent.
function fakeGemini(prompt) {
  if (prompt.includes('You extract structured information')) {
    return { summary: 'CS student', skills: [
      { name: 'reactjs', category: 'Frontend', evidence: 'built a React dashboard for attendance' },
      { name: 'js', category: 'Language', evidence: 'JavaScript projects at university' },
      { name: 'GitHub', category: 'Tool', evidence: 'used GitHub for coursework' },
    ], experience: [{ title: 'Intern', org: 'Lab', duration: '3 months', description: 'built a React dashboard for attendance' }], education: [] };
  }
  if (prompt.includes('You read job descriptions')) {
    return { required: ['JavaScript', 'React', 'Git', 'REST APIs'], preferred: ['TypeScript', 'Docker'] };
  }
  return { skills: [
    { name: 'React', status: 'matched', evidence: 'built a React dashboard for attendance', explanation: 'Project.' },
    { name: 'JavaScript', status: 'matched', evidence: 'JavaScript projects at university', explanation: 'Projects.' },
    { name: 'Git', status: 'partial', evidence: 'used GitHub for coursework', explanation: 'Only coursework.' },
    { name: 'REST APIs', status: 'missing', evidence: '', explanation: 'Not mentioned.' },
    { name: 'TypeScript', status: 'missing', evidence: '', explanation: 'Not mentioned.' },
  ] }; // Docker left out on purpose: the code must mark it missing
}

test('full API flow and ownership checks', { skip }, async () => {
  process.env.MONGODB_URI = TEST_DB;
  process.env.JWT_SECRET = 'test-secret';
  process.env.GEMINI_API_KEY = 'fake';
  process.env.DAILY_ANALYSIS_LIMIT = '1';
  delete process.env.SMTP_HOST;

  const realFetch = global.fetch;
  global.fetch = async (url, options) => {
    if (String(url).includes('generativelanguage.googleapis.com')) {
      const prompt = JSON.parse(options.body).contents[0].parts[0].text;
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(fakeGemini(prompt)) }] } }] }) };
    }
    return realFetch(url, options);
  };

  const mongoose = require('mongoose');
  const app = require('../server/app');
  const connectDB = require('../server/db');
  const Resource = require('../server/models/Resource');
  await connectDB(); // connect before we use any model directly
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;

  // Helper: calls the API and returns { status, body }.
  async function call(method, path, token, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await realFetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const type = res.headers.get('content-type') || '';
    return { status: res.status, body: type.includes('json') ? await res.json() : Buffer.from(await res.arrayBuffer()), type };
  }

  const stamp = Date.now();
  const emailA = `test-${stamp}-a@example.com`;
  const emailB = `test-${stamp}-b@example.com`;
  let resource;
  try {
    resource = await Resource.create({ skillTags: ['rest apis'], title: 'Test REST course', provider: 'Test', url: `https://example.com/${stamp}`, cost: 'Free', hours: 2 });

    // --- Auth ---
    const a = await call('POST', '/auth/register', null, { name: 'User A', email: emailA, password: 'password123' });
    assert.strictEqual(a.status, 201);
    const b = await call('POST', '/auth/register', null, { name: 'User B', email: emailB, password: 'password123' });
    const tokenA = a.body.data.token;
    const tokenB = b.body.data.token;
    assert.strictEqual((await call('POST', '/auth/register', null, { name: 'Again', email: emailA, password: 'password123' })).status, 409);
    assert.strictEqual((await call('POST', '/auth/login', null, { email: emailA, password: 'wrong-password' })).status, 401);
    assert.strictEqual((await call('POST', '/auth/login', null, { email: emailA, password: { $ne: null } })).status, 400);
    assert.strictEqual((await call('POST', '/auth/login', null, { email: emailA, password: 'password123' })).status, 200);
    assert.strictEqual((await call('GET', '/resumes', null)).status, 401);

    // --- Resume (pasted text) ---
    const text = 'Computer science student. '.repeat(10) + 'I built a React dashboard for attendance. JavaScript projects at university. I used GitHub for coursework.';
    const resume = await call('POST', '/resumes', tokenA, { text });
    assert.strictEqual(resume.status, 201);
    assert.deepStrictEqual(resume.body.data.parsed.skills.map((s) => s.name), ['React', 'JavaScript', 'GitHub']); // aliases cleaned
    const resumeId = resume.body.data._id;
    assert.strictEqual((await call('PUT', `/resumes/${resumeId}`, tokenA, { parsed: resume.body.data.parsed })).body.data.confirmed, true);

    // --- Job + analysis ---
    const job = await call('POST', '/jobs', tokenA, { title: 'Frontend Intern', company: 'Test Co', text: 'We need JavaScript, React, Git and REST APIs. Nice to have: TypeScript and Docker. '.repeat(2) });
    assert.strictEqual(job.status, 201);
    const jobId = job.body.data._id;
    const analysis = await call('POST', '/analyses', tokenA, { resumeId, jobId });
    assert.strictEqual(analysis.status, 201);
    // required: JS 2 + React 2 + Git 1 + REST 0 = 5 of 8; preferred: 0 of 2  -> 5/10 = 50
    assert.strictEqual(analysis.body.data.score, 50);
    assert.strictEqual(analysis.body.data.tier, 'Developing');
    assert.strictEqual(analysis.body.data.skills.find((s) => s.name === 'Docker').status, 'missing');
    assert.strictEqual(analysis.body.data.emailStatus, 'skipped');
    const analysisId = analysis.body.data._id;

    // Daily limit is 1, so a second analysis today is refused.
    assert.strictEqual((await call('POST', '/analyses', tokenA, { resumeId, jobId })).status, 429);

    // --- Recommendations ---
    const recs = await call('GET', `/analyses/${analysisId}/recommendations`, tokenA);
    const rest = recs.body.data.recommendations.find((r) => r.skillName === 'REST APIs');
    assert.strictEqual(rest.resource.title, 'Test REST course');
    assert.strictEqual(rest.priority, 'High');
    assert.strictEqual(rest.impact, 20); // closing REST APIs: 7/10 = 70, up from 50
    assert.strictEqual(recs.body.data.recommendations.find((r) => r.skillName === 'Docker').isSearch, true);
    const patched = await call('PATCH', `/analyses/${analysisId}/recommendations/${rest.id}`, tokenA, { enrolled: true });
    assert.strictEqual(patched.body.data.enrolled, true);

    // --- PDF, history, stats ---
    const pdf = await call('GET', `/analyses/${analysisId}/report.pdf`, tokenA);
    assert.strictEqual(pdf.type, 'application/pdf');
    assert.strictEqual(pdf.body.subarray(0, 4).toString(), '%PDF');
    const list = await call('GET', '/analyses?search=frontend&sort=score&page=1&limit=5', tokenA);
    assert.strictEqual(list.body.meta.total, 1);
    assert.strictEqual((await call('GET', '/analyses?search=nothing-like-this', tokenA)).body.meta.total, 0);
    assert.strictEqual((await call('GET', '/analyses/stats', tokenA)).body.data.bestScore, 50);

    // --- Ownership: user B cannot read, edit or delete user A's data ---
    assert.strictEqual((await call('GET', `/resumes/${resumeId}`, tokenB)).status, 404);
    assert.strictEqual((await call('PUT', `/resumes/${resumeId}`, tokenB, { parsed: {} })).status, 404);
    assert.strictEqual((await call('DELETE', `/resumes/${resumeId}`, tokenB)).status, 404);
    assert.strictEqual((await call('DELETE', `/jobs/${jobId}`, tokenB)).status, 404);
    assert.strictEqual((await call('GET', `/analyses/${analysisId}`, tokenB)).status, 404);
    assert.strictEqual((await call('GET', `/analyses/${analysisId}/recommendations`, tokenB)).status, 404);
    assert.strictEqual((await call('GET', `/analyses/${analysisId}/report.pdf`, tokenB)).status, 404);
    assert.strictEqual((await call('DELETE', `/analyses/${analysisId}`, tokenB)).status, 404);
    assert.strictEqual((await call('POST', '/analyses', tokenB, { resumeId, jobId })).status, 404);
    assert.strictEqual((await call('GET', '/analyses', tokenB)).body.meta.total, 0);
    assert.strictEqual((await call('GET', '/resumes/not-an-id', tokenA)).status, 404);

    // Owner can delete.
    assert.strictEqual((await call('DELETE', `/analyses/${analysisId}`, tokenA)).status, 200);
  } finally {
    // Clean up everything this test created, then always stop the server.
    global.fetch = realFetch;
    server.close();
    const User = require('../server/models/User');
    const users = await User.find({ email: { $in: [emailA, emailB] } });
    const ids = users.map((u) => u._id);
    await Promise.all(['Resume', 'Job', 'Analysis'].map((name) => mongoose.model(name).deleteMany({ user: { $in: ids } })));
    await User.deleteMany({ _id: { $in: ids } });
    if (resource) await Resource.deleteOne({ _id: resource._id });
    await mongoose.connection.close();
  }
});
