const Analysis = require('../models/Analysis');
const User = require('../models/User');
const { buildReportPdf } = require('../services/reportPdf');
const { sendAnalysisEmail } = require('../services/mailer');

// GET /api/analyses/:id/report.pdf: sends the PDF report for one of this user's analyses (Module 7).
async function downloadReport(req, res) {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user.id }).populate('recommendations.resource');
    if (!analysis) return res.status(404).json({ success: false, error: 'Analysis not found.' });

    const user = await User.findById(req.user.id);
    const pdf = await buildReportPdf(analysis, user);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="skillmatch-report-${analysis._id}.pdf"`,
    });
    res.send(pdf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Could not create the report.' });
  }
}

// POST /api/analyses/:id/resend-email: tries to email the report again.
async function resendEmail(req, res) {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user.id });
    if (!analysis) return res.status(404).json({ success: false, error: 'Analysis not found.' });

    const user = await User.findById(req.user.id);
    analysis.emailStatus = await sendAnalysisEmail(analysis, user);
    await analysis.save();

    if (analysis.emailStatus === 'skipped') {
      return res.status(503).json({ success: false, error: 'Email is not set up on this server.' });
    }
    if (analysis.emailStatus === 'failed') {
      return res.status(502).json({ success: false, error: 'The email could not be sent. Please try again later.' });
    }
    res.json({ success: true, data: { emailStatus: analysis.emailStatus } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Could not send the email.' });
  }
}

module.exports = { downloadReport, resendEmail };
