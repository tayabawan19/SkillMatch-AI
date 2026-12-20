// Service: emails the analysis summary with the PDF report attached, using nodemailer + SMTP (Module 7).
const nodemailer = require('nodemailer');
const { buildReportPdf } = require('./reportPdf');
const { SOURCE_NAMES } = require('./jobSources');

// Escapes HTML special characters so user text (job title, skill names) cannot inject HTML (XSS, Lab 15).
function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Creates the SMTP connection settings from env vars, or returns null if email is not set up.
function createTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT) || 465;
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // port 465 uses TLS from the start
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

// Builds the email body: score, tier, and the top 3 gaps with a learning link each.
function buildEmailHtml(analysis, user) {
  const order = { High: 0, Medium: 1, Low: 2 };
  const gaps = analysis.skills.filter((s) => s.status !== 'matched')
    .sort((a, b) => (order[a.priority] ?? 3) - (order[b.priority] ?? 3))
    .slice(0, 3);

  const gapItems = gaps.map((gap) => {
    const rec = analysis.recommendations.find((r) => r.skillName === gap.name);
    let link = '';
    if (rec && rec.resource) link = ` - <a href="${escapeHtml(rec.resource.url)}">${escapeHtml(rec.resource.title)}</a>`;
    else if (rec && rec.searchUrl) link = ` - <a href="${escapeHtml(rec.searchUrl)}">search for tutorials</a>`;
    return `<li><strong>${escapeHtml(gap.name)}</strong> (${escapeHtml(gap.priority)} priority)${link}</li>`;
  }).join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 560px;">
      <h2 style="color:#4338ca;">Your SkillMatch AI report</h2>
      <p>Hi ${escapeHtml(user.name)},</p>
      <p>Here is your result for <strong>${escapeHtml(analysis.jobTitle)}</strong>${analysis.company ? ` at ${escapeHtml(analysis.company)}` : ''}.</p>
      ${analysis.jobSourceUrl ? `<p>Source: <a href="${escapeHtml(analysis.jobSourceUrl)}">${SOURCE_NAMES[analysis.jobSource]}</a></p>` : ''}
      <p style="font-size: 22px;"><strong>${analysis.score} / 100</strong> - ${escapeHtml(analysis.tier)}</p>
      <h3>Top gaps to work on</h3>
      ${gaps.length ? `<ol>${gapItems}</ol>` : '<p>No gaps found. Well done!</p>'}
      <p>The full report is attached as a PDF.</p>
    </div>`;
}

// Sends the email and returns 'sent', 'failed' or 'skipped' (when SMTP is not configured).
// It never throws, so a mail problem can never break the analysis itself.
async function sendAnalysisEmail(analysis, user) {
  const transport = createTransport();
  if (!transport || !user) return 'skipped';
  try {
    await analysis.populate('recommendations.resource'); // we need the resource titles and links
    const pdf = await buildReportPdf(analysis, user);
    await transport.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: user.email,
      subject: `Your readiness score for ${analysis.jobTitle}: ${analysis.score}/100`,
      html: buildEmailHtml(analysis, user),
      attachments: [{ filename: 'skillmatch-report.pdf', content: pdf, contentType: 'application/pdf' }],
    });
    return 'sent';
  } catch (err) {
    console.error('Email failed:', err.message);
    return 'failed';
  }
}

module.exports = { sendAnalysisEmail, escapeHtml, buildEmailHtml };
