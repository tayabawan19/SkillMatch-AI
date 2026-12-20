import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch, downloadReport } from '../api.js';
import Status from '../components/Status.jsx';
import StepIndicator from '../components/StepIndicator.jsx';
import SkillCard from '../components/SkillCard.jsx';
import Icon from '../components/Icon.jsx';

const COLUMNS = [
  { status: 'matched', title: 'Matched Skills', note: 'Strong evidence in resume', icon: 'badge', head: 'bg-emerald-50 text-emerald-800', pill: 'bg-emerald-200 text-emerald-900', bar: 'bg-emerald-700', tile: 'bg-emerald-100 text-emerald-700' },
  { status: 'partial', title: 'Partially Met Skills', note: 'Found, but needs more depth', icon: 'zap', head: 'bg-amber-50 text-amber-800', pill: 'bg-amber-200 text-amber-900', bar: 'bg-amber-400', tile: 'bg-amber-100 text-amber-600' },
  { status: 'missing', title: 'Missing Skills', note: 'Priority gaps for this role', icon: 'flag', head: 'bg-red-50 text-red-700', pill: 'bg-red-200 text-red-900', bar: 'bg-red-600', tile: 'bg-red-100 text-red-600' },
];
const EMAIL_TEXT = { sent: 'A copy of this report was emailed to you.', failed: 'The email could not be sent.', skipped: 'Email is not set up on this server.', pending: '' };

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
  const listOf = (s) => analysis.skills.filter((skill) => skill.status === s);
  const percentOf = (s) => (total ? Math.round((listOf(s).length / total) * 100) : 0);

  return (
    <>
      <StepIndicator current={3} />
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Role Fit &amp; Skill Gap Breakdown</h1>
        <p className="mt-1 flex flex-wrap items-center gap-1 text-slate-600">
          <Icon name="briefcase" className="h-4 w-4" /> Target Role: <strong>{analysis.jobTitle}{analysis.company ? ` @ ${analysis.company}` : ''}</strong>
          <span className="text-slate-400">·</span> Analyzed {total} job skills against {analysis.resume ? analysis.resume.fileName : 'your resume'}
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">● {analysis.tier}</span>
            <h2 className="mt-3 text-4xl font-bold leading-tight">
              You match <span className="text-indigo-700 underline decoration-4 underline-offset-4">{analysis.score}%</span> of this role's requirements
            </h2>
            <p className="mt-2 text-slate-600">{listOf('matched').length} of {total} skills matched on {new Date(analysis.createdAt).toLocaleDateString()}. {EMAIL_TEXT[analysis.emailStatus]}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3 xl:flex-nowrap">
            <button onClick={handleDownload} className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50">
              <Icon name="download" className="h-4 w-4" /> Export Summary
            </button>
            {analysis.emailStatus === 'failed' && (
              <button onClick={handleResend} className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm hover:bg-slate-50"><Icon name="mail" className="h-4 w-4" /> Resend email</button>
            )}
            <Link to={`/analyses/${id}/recommendations`} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
              View Recommendations &amp; Learning Path <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </div>
        {message && <p className="mt-2 text-sm text-slate-500">{message}</p>}

        <div className="mt-8 flex justify-between text-xs">
          <span className="font-semibold tracking-wide">Skill distribution</span>
          <span className="font-mono text-slate-500">{percentOf('matched')}% Matched • {percentOf('partial')}% Partial • {percentOf('missing')}% Gap</span>
        </div>
        <div className="mt-2 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          {COLUMNS.map((col) => <div key={col.status} className={col.bar} style={{ width: `${percentOf(col.status)}%` }}></div>)}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.status} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full ${col.tile}`}><Icon name={col.icon} className="h-5 w-5" /></span>
              <div><p className="text-lg font-medium">{listOf(col.status).length} {col.title}</p><p className="text-sm text-slate-500">{col.note}</p></div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {COLUMNS.map((col) => (
          <section key={col.status} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <header className={`flex items-start justify-between p-4 ${col.head}`}>
              <div>
                <h2 className="flex items-center gap-2 text-lg font-medium text-slate-900"><Icon name={col.icon} className="h-5 w-5" /> {col.title} ({listOf(col.status).length})</h2>
                <p className="text-sm">{col.note}</p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${col.pill}`}>{percentOf(col.status)}%</span>
            </header>
            <div className="space-y-3 p-4">
              {listOf(col.status).map((skill) => <SkillCard key={skill.name} skill={skill} />)}
              {listOf(col.status).length === 0 && <p className="text-sm text-slate-500">None.</p>}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-8 flex flex-col gap-4 rounded-2xl bg-indigo-700 p-6 text-white shadow-md md:flex-row md:items-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15"><Icon name="sparkles" className="h-6 w-6" /></span>
        <div className="flex-1">
          <h2 className="text-lg font-semibold">Ready to close the gap?</h2>
          <p className="text-indigo-100">We matched a learning resource from our checked catalog to each of your {listOf('partial').length + listOf('missing').length} gaps.</p>
        </div>
        <Link to={`/analyses/${id}/recommendations`} className="flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 font-medium text-indigo-700 hover:bg-indigo-50">
          View Recommendations <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </section>
      <p className="mt-6 text-xs text-slate-500">
        Score = (required skills × 2 + preferred × 1, with matched = 1, partial = 0.5, missing = 0) ÷ total weight × 100.
        The AI only classifies each skill; our code calculates the score. AI can misread unusual wording, so check the evidence.
      </p>
    </>
  );
}

export default Results;
