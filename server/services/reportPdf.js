// Service: builds the A4 PDF report in memory with pdfkit and returns it as a Buffer (Module 7).
// We never save the file to disk (Vercel has no permanent disk).
// pdfkit writes plain text, not HTML, so user text cannot inject markup into the PDF.
const { SOURCE_NAMES } = require('./jobSources');

const COLORS = { matched: '#15803d', partial: '#b45309', missing: '#b91c1c', indigo: '#4338ca', grey: '#64748b' };

// Writes a section heading.
function heading(doc, text, color = COLORS.indigo) {
  doc.moveDown(0.8).fillColor(color).font('Helvetica-Bold').fontSize(13).text(text);
  doc.moveDown(0.3).fillColor('black').font('Helvetica').fontSize(10);
}

// Writes the list of skills that have one status (matched, partial or missing).
function skillTable(doc, skills, status, title) {
  const list = skills.filter((s) => s.status === status);
  heading(doc, `${title} (${list.length})`, COLORS[status]);
  if (list.length === 0) {
    doc.fillColor(COLORS.grey).text('None.').fillColor('black');
    return;
  }
  list.forEach((s) => {
    doc.font('Helvetica-Bold').text(`${s.name}  `, { continued: true })
      .font('Helvetica').fillColor(COLORS.grey).text(`${s.kind}${s.priority ? ` · ${s.priority} priority` : ''}`);
    doc.fillColor('black');
    if (s.evidence) doc.text(`Evidence: "${s.evidence}"`, { indent: 12 });
    if (s.explanation) doc.text(s.explanation, { indent: 12 });
    doc.moveDown(0.3);
  });
}

// Builds the whole report. analysis.recommendations.resource must be populated.
// pdfkit is loaded with import() because it uses ES modules inside (Vercel cannot require() them).
async function buildReportPdf(analysis, user) {
  const { default: PDFDocument } = await import('pdfkit');
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk)); // collect the PDF bytes in memory
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Title block
    doc.fillColor(COLORS.indigo).font('Helvetica-Bold').fontSize(20).text('SkillMatch AI: Job-Readiness Report');
    doc.moveDown(0.5).fillColor('black').font('Helvetica').fontSize(11);
    doc.text(`Student: ${user ? user.name : ''}`);
    doc.text(`Job: ${analysis.jobTitle}${analysis.company ? ` at ${analysis.company}` : ''}`);
    if (analysis.jobSourceUrl) doc.text(`Source: ${SOURCE_NAMES[analysis.jobSource]} (${analysis.jobSourceUrl})`);
    doc.text(`Date: ${new Date(analysis.createdAt).toDateString()}`);

    // Score block
    const counts = { matched: 0, partial: 0, missing: 0 };
    analysis.skills.forEach((s) => { counts[s.status]++; });
    doc.moveDown(0.8).font('Helvetica-Bold').fontSize(16).text(`Readiness score: ${analysis.score} / 100  (${analysis.tier})`);
    doc.font('Helvetica').fontSize(11)
      .text(`Matched: ${counts.matched}    Partially met: ${counts.partial}    Missing: ${counts.missing}`);

    skillTable(doc, analysis.skills, 'matched', 'Matched skills');
    skillTable(doc, analysis.skills, 'partial', 'Partially met skills');
    skillTable(doc, analysis.skills, 'missing', 'Missing skills');

    // Recommendations, ordered by the priority of their skill gap
    heading(doc, 'Recommended learning (by priority)');
    const order = { High: 0, Medium: 1, Low: 2 };
    const priorityOf = (rec) => (analysis.skills.find((s) => s.name === rec.skillName) || {}).priority;
    const recs = [...analysis.recommendations].sort((a, b) => (order[priorityOf(a)] ?? 3) - (order[priorityOf(b)] ?? 3));
    if (recs.length === 0) doc.text('No gaps found. Well done!');
    recs.forEach((rec) => {
      doc.font('Helvetica-Bold').text(`[${priorityOf(rec) || '-'}] ${rec.skillName}: `, { continued: true }).font('Helvetica');
      if (rec.resource) {
        const r = rec.resource;
        doc.text(`${r.title} (${r.provider}, ${r.cost}, about ${r.hours} h)`);
        doc.fillColor(COLORS.indigo).text(r.url, { link: r.url, underline: true, indent: 12 }).fillColor('black');
      } else {
        doc.text('No course in our catalog yet. Search link:');
        doc.fillColor(COLORS.indigo).text(rec.searchUrl, { link: rec.searchUrl, underline: true, indent: 12 }).fillColor('black');
      }
      doc.moveDown(0.3);
    });

    // How the score works
    heading(doc, 'How the score is calculated', COLORS.grey);
    doc.fontSize(9).fillColor(COLORS.grey).text(
      'Each job skill is required (weight 2) or preferred (weight 1). Matched earns 1 point, partially met 0.5, missing 0. ' +
      'Score = sum(weight x points) / sum(weights) x 100. Tiers: 80+ Strong Fit, 60-79 Good Fit, 40-59 Developing, below 40 Early Stage. ' +
      'The AI only classifies each skill; the score itself is calculated by our own code.'
    );

    doc.end();
  });
}

module.exports = { buildReportPdf };
