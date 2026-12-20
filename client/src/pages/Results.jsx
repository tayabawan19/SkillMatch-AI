import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch, downloadReport } from '../api.js';
import Status from '../components/Status.jsx';
import StepIndicator from '../components/StepIndicator.jsx';
import ScoreDonut from '../components/ScoreDonut.jsx';
import SkillCard from '../components/SkillCard.jsx';

const COLUMNS = [
  { status: 'matched', title: 'Matched', text: 'text-green-700', bar: 'bg-green-500' },
  { status: 'partial', title: 'Partially Met', text: 'text-amber-700', bar: 'bg-amber-400' },
  { status: 'missing', title: 'Missing', text: 'text-red-700', bar: 'bg-red-500' },
];
const EMAIL_TEXT = { sent: 'A copy was emailed to you.', failed: 'The email could not be sent.', skipped: 'Email is not set up on this server.', pending: '' };

// Page: Match Results for one analysis, loaded with useParams + useEffect (Lab 14).
function Results() {
  const { id } = useParams(); // the :id part of /analyses/:id
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [message, setMessage] = useState('');

  // Load this analysis whenever the id in the URL changes.
  useEffect(() => {
    async function load() {
      setStatus('loading');
      try {
        const json = await apiFetch(`/analyses/${id}`);
        setAnalysis(json.data);
        setStatus('ready');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    }
    load();
  }, [id]);

  // Downloads the PDF report.
  async function handleDownload() {
    setMessage('');
    try {
      await downloadReport(id);
    } catch (err) {
      setMessage(err.message);
    }
  }

  // Asks the server to email the report again.
  async function handleResend() {
    setMessage('Sending...');
    try {
      const json = await apiFetch(`/analyses/${id}/resend-email`, { method: 'POST' });
      setAnalysis({ ...analysis, emailStatus: json.data.emailStatus });
      setMessage('Email sent.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (status !== 'ready') return <Status status={status} error={error} />;

  const total = analysis.skills.length;
  const countOf = (s) => analysis.skills.filter((skill) => skill.status === s).length;

  return (
    <>
      <StepIndicator current={3} />
      <header className="mb-6 flex flex-col gap-6 rounded-xl bg-white p-6 shadow-sm md:flex-row md:items-center">
        <ScoreDonut score={analysis.score} />
        <div className="flex-1">
          <p className="text-sm text-slate-500">Match results for</p>
          <h1 className="text-2xl font-bold">{analysis.jobTitle}{analysis.company ? ` · ${analysis.company}` : ''}</h1>
          <p className="mt-1 text-lg font-semibold text-indigo-700">{analysis.tier}</p>
          <p className="text-sm text-slate-500">
            {countOf('matched')} of {total} skills matched · compared with {analysis.resume ? analysis.resume.fileName : 'your resume'} on {new Date(analysis.createdAt).toLocaleDateString()}
          </p>
          {/* Split bar: each part's width is its share of all skills */}
          <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
            {COLUMNS.map((col) => (
              <div key={col.status} className={col.bar} style={{ width: `${total ? (countOf(col.status) / total) * 100 : 0}%` }}></div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={handleDownload} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
              Download PDF report
            </button>
            <Link to={`/analyses/${id}/recommendations`} className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
              View recommendations
            </Link>
            {analysis.emailStatus === 'failed' && (
              <button onClick={handleResend} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Resend email</button>
            )}
          </div>
          <p className="mt-2 text-sm text-slate-500">{message || EMAIL_TEXT[analysis.emailStatus]}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const skills = analysis.skills.filter((skill) => skill.status === col.status);
          return (
            <section key={col.status} className="rounded-xl bg-white p-4 shadow-sm">
              <h2 className={`mb-3 font-bold ${col.text}`}>{col.title} ({skills.length})</h2>
              <div className="space-y-3">
                {skills.map((skill) => <SkillCard key={skill.name} skill={skill} />)}
                {skills.length === 0 && <p className="text-sm text-slate-500">None.</p>}
              </div>
            </section>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-slate-500">
        Score = (required skills × 2 + preferred × 1, with matched = 1, partial = 0.5, missing = 0) ÷ total weight × 100.
        The AI only classifies each skill; our code calculates the score. AI can misread unusual wording, so check the evidence.
      </p>
    </>
  );
}

export default Results;
