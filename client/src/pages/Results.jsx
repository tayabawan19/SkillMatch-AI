import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Download, Mail } from 'lucide-react';
import { apiFetch, downloadReport } from '../api.js';
import Status from '../components/Status.jsx';
import ScoreDonut from '../components/ScoreDonut.jsx';
import SkillCard from '../components/SkillCard.jsx';

// Columns in the order a student should read them: gaps first. dot = the status colour.
const COLUMNS = [
  { status: 'missing', title: 'Missing', note: 'Not found in your resume', dot: 'bg-red-600', empty: 'Nothing missing.' },
  { status: 'partial', title: 'Partially met', note: 'Found, but not at the level asked', dot: 'bg-amber-500', empty: 'No partial matches.' },
  { status: 'matched', title: 'Matched', note: 'Clear evidence in your resume', dot: 'bg-green-600', empty: 'No matches yet.' },
];
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };
const EMAIL_TEXT = { sent: 'A copy was emailed to you.', failed: 'The email could not be sent.', skipped: 'Email is not set up on this server.', pending: '' };
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600';

// Page: Match Results for one analysis, loaded with useParams + useEffect (Lab 14).
function Results() {
  const { id } = useParams(); // the :id part of /analyses/:id
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [message, setMessage] = useState('');
  const [attempt, setAttempt] = useState(0); // "Try again" adds 1, which re-runs the effect

  // Load this analysis whenever the id in the URL changes (or the user retries).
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
  }, [id, attempt]);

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

  if (status !== 'ready') return <Status status={status} error={error} onRetry={() => setAttempt(attempt + 1)} loadingText="Loading your results..." />;

  const total = analysis.skills.length;
  // Skills with one status, gaps sorted High → Low priority.
  const listOf = (s) => analysis.skills.filter((skill) => skill.status === s)
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3));
  const share = (s) => (total ? (listOf(s).length / total) * 100 : 0);
  const date = new Date(analysis.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <article className="max-w-5xl">
      <Link to="/history" className={`inline-flex items-center gap-1 rounded text-sm text-zinc-500 hover:text-zinc-900 ${focusRing}`}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Report history
      </Link>

      <header className="mt-6">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Match results · {date}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-900">{analysis.jobTitle}</h1>
        <p className="mt-2 text-zinc-600">
          {analysis.company && <>{analysis.company} · </>}compared with {analysis.resume ? analysis.resume.fileName : 'your resume'}
        </p>
      </header>

      {total === 0 ? (
        <section className="mt-10 border-t border-zinc-200 pt-10">
          <h2 className="text-xl font-semibold">No skills were found in this job description</h2>
          <p className="mt-2 max-w-prose text-zinc-600">The AI could not pick out any required or preferred skills, so there is nothing to compare. Try a longer job description that lists the requirements.</p>
          <Link to="/job" className={`mt-6 inline-block rounded-md bg-accent-600 px-4 py-2 text-sm font-medium text-white hover:bg-accent-700 ${focusRing}`}>Try another job</Link>
        </section>
      ) : (
        <>
          <section className="mt-10 grid grid-cols-1 items-center gap-10 border-y border-zinc-200 py-10 md:grid-cols-[auto_1fr]">
            <ScoreDonut score={analysis.score} size={184} />
            <div>
              <h2 className="text-2xl font-semibold text-zinc-900">{analysis.tier}</h2>
              <p className="mt-1 text-zinc-600">You match {listOf('matched').length} of the {total} skills this job asks for.</p>

              <div className="mt-6 flex h-2 gap-0.5 overflow-hidden rounded-full bg-zinc-100" aria-hidden="true">
                {[...COLUMNS].reverse().map((col) => <div key={col.status} className={col.dot} style={{ width: `${share(col.status)}%` }}></div>)}
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-zinc-600">
                {[...COLUMNS].reverse().map((col) => (
                  <li key={col.status} className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`}></span>{col.title} <span className="font-medium text-zinc-900">{listOf(col.status).length}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={`/analyses/${id}/recommendations`} className={`inline-flex items-center gap-2 rounded-md bg-accent-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700 ${focusRing}`}>
                  View recommendations <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button onClick={handleDownload} className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 ${focusRing}`}>
                  <Download className="h-4 w-4" aria-hidden="true" /> Download PDF
                </button>
                {analysis.emailStatus === 'failed' && (
                  <button onClick={handleResend} className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 ${focusRing}`}>
                    <Mail className="h-4 w-4" aria-hidden="true" /> Resend email
                  </button>
                )}
              </div>
              <p className="mt-3 text-sm text-zinc-500" aria-live="polite">{message || EMAIL_TEXT[analysis.emailStatus]}</p>
            </div>
          </section>

          <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-3">
            {COLUMNS.map((col) => (
              <section key={col.status} aria-labelledby={`col-${col.status}`}>
                <h2 id={`col-${col.status}`} className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
                  <span className={`h-2 w-2 rounded-full ${col.dot}`}></span>{col.title}
                  <span className="font-sans text-sm font-normal text-zinc-500">{listOf(col.status).length}</span>
                </h2>
                <p className="mt-1 text-sm text-zinc-500">{col.note}</p>
                <ul className="mt-2 divide-y divide-zinc-100">
                  {listOf(col.status).map((skill) => <SkillCard key={skill.name} skill={skill} />)}
                </ul>
                {listOf(col.status).length === 0 && <p className="py-4 text-sm text-zinc-400">{col.empty}</p>}
              </section>
            ))}
          </div>

          <p className="mt-14 max-w-prose border-t border-zinc-200 pt-6 text-xs leading-relaxed text-zinc-500">
            How the score works: required skills count twice, preferred skills once; matched = 1, partial = 0.5, missing = 0.
            The AI only sorts each skill; our code calculates the score. The AI can misread unusual wording, so check the evidence.
          </p>
        </>
      )}
    </article>
  );
}

export default Results;
