import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, ExternalLink } from 'lucide-react';
import { apiFetch, getUser, downloadReport } from '../api.js';
import Status from '../components/Status.jsx';
import ScoreDonut from '../components/ScoreDonut.jsx';
import { ScoreTrend, GapImpactChart } from '../components/DashboardCharts.jsx';

// Helper: for one kind of skill ('required' or 'preferred'), how many are matched / partial / missing.
function countByKind(skills, kind) {
  const list = skills.filter((s) => s.kind === kind);
  const count = (status) => list.filter((s) => s.status === status).length;
  return { total: list.length, matched: count('matched'), partial: count('partial'), missing: count('missing') };
}

// Helper: style that fades a block in after "ms" milliseconds (uses animate-rise from index.css).
const delay = (ms) => ({ animationDelay: `${ms}ms` });
const sectionTitle = 'text-lg font-semibold text-zinc-900';

// Page: Dashboard: the latest analysis at a glance, charts, then the next steps (Lab 14 status pattern).
function Dashboard() {
  const user = getUser();
  const firstName = user ? user.name.split(' ')[0] : '';
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [recs, setRecs] = useState([]);
  const [history, setHistory] = useState([]); // every past score, oldest first, for the trend chart
  const [attempt, setAttempt] = useState(0); // "Try again" adds 1, which re-runs the effect

  // Load the newest analysis, its recommendations, and the score history.
  useEffect(() => {
    async function load() {
      setStatus('loading');
      try {
        const latest = await apiFetch('/analyses?limit=1');
        if (latest.data.length > 0) {
          const id = latest.data[0]._id;
          const [full, recommendations, stats] = await Promise.all([
            apiFetch(`/analyses/${id}`), apiFetch(`/analyses/${id}/recommendations`), apiFetch('/analyses/stats'),
          ]);
          setAnalysis(full.data);
          setRecs(recommendations.data.recommendations);
          setHistory(stats.data.overTime);
        }
        setStatus('ready');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    }
    load();
  }, [attempt]);

  if (status !== 'ready') return <Status status={status} error={error} onRetry={() => setAttempt(attempt + 1)} />;

  if (!analysis) {
    return (
      <section className="max-w-xl animate-rise">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Welcome, {firstName}</h1>
        <p className="mt-3 text-zinc-600">You have not run an analysis yet. It takes three steps:</p>
        <ol className="mt-4 list-inside list-decimal space-y-1 text-zinc-700">
          <li>Upload your resume and check what we read from it.</li>
          <li>Paste a job description, or pick a sample.</li>
          <li>See your score, your gaps and a course for each gap.</li>
        </ol>
        <Link to="/resume" className="mt-8 inline-flex items-center gap-2 rounded-md bg-accent-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700">
          Upload your resume <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  const skills = analysis.skills;
  const matched = skills.filter((s) => s.status === 'matched').length;
  // One entry per gap (its first, best course), highest priority first: keep a rec if it is the first with that skill name.
  const gaps = recs.filter((rec, i) => recs.findIndex((r) => r.skillName === rec.skillName) === i);
  const kinds = [{ label: 'Required skills', ...countByKind(skills, 'required') }, { label: 'Preferred skills', ...countByKind(skills, 'preferred') }];
  const stats = [
    { label: 'Skills matched', value: `${matched} / ${skills.length}` },
    { label: 'Gaps to close', value: gaps.length },
    { label: 'Top gap', value: gaps[0] ? gaps[0].skillName : 'None' },
    { label: 'If every gap is closed', value: analysis.potentialScore || 100 },
  ];

  return (
    <>
      <header className="flex animate-rise flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Welcome back, {firstName}</h1>
          <p className="mt-2 text-zinc-600">
            Latest analysis: <Link to={`/analyses/${analysis._id}`} className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-900">{analysis.jobTitle}</Link>
            {analysis.company && <> at {analysis.company}</>} · {new Date(analysis.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
          </p>
        </div>
        <button onClick={() => downloadReport(analysis._id).catch((err) => alert(err.message))}
          className="inline-flex items-center gap-2 self-start rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 md:self-auto">
          <Download className="h-4 w-4" aria-hidden="true" /> Download PDF
        </button>
      </header>

      <section className="mt-10 grid animate-rise grid-cols-1 items-center gap-10 border-y border-zinc-200 py-10 md:grid-cols-[auto_1fr]" style={delay(80)}>
        <ScoreDonut score={analysis.score} size={168} />
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900">{analysis.tier}</h2>
          <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <div key={stat.label} className="animate-rise" style={delay(250 + i * 70)}>
                <dt className="text-sm text-zinc-500">{stat.label}</dt>
                <dd className="mt-1 truncate text-xl font-medium text-zinc-900">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mt-12 grid animate-rise grid-cols-1 gap-12 lg:grid-cols-[1.5fr_1fr]" style={delay(200)}>
        <section>
          <h2 className={sectionTitle}>Score over time</h2>
          <p className="mt-1 text-sm text-zinc-500">Your readiness score for each analysis you have run.</p>
          {history.length > 0 && <div className="mt-4"><ScoreTrend points={history} /></div>}
          {history.length < 2 && <p className="text-sm text-zinc-500">Run another analysis to start seeing a trend.</p>}
        </section>
        <section>
          <h2 className={sectionTitle}>By skill type</h2>
          <p className="mt-1 text-sm text-zinc-500">Required skills count twice as much as preferred ones.</p>
          {kinds.filter((k) => k.total > 0).map((k, i) => (
            <div key={k.label} className="mt-6">
              <div className="flex justify-between text-sm"><span className="text-zinc-700">{k.label}</span><span className="text-zinc-500">{k.matched} of {k.total} matched</span></div>
              <div className="mt-2 flex h-2.5 origin-left animate-grow gap-0.5 overflow-hidden rounded-full bg-zinc-100" style={delay(400 + i * 120)} aria-hidden="true">
                <div className="bg-green-600" style={{ width: `${(k.matched / k.total) * 100}%` }}></div>
                <div className="bg-amber-500" style={{ width: `${(k.partial / k.total) * 100}%` }}></div>
                <div className="bg-red-600" style={{ width: `${(k.missing / k.total) * 100}%` }}></div>
              </div>
            </div>
          ))}
        </section>
      </div>

      <div className="mt-14 grid animate-rise grid-cols-1 gap-12 lg:grid-cols-2" style={delay(320)}>
        <section>
          <h2 className={sectionTitle}>Points to gain</h2>
          <p className="mt-1 text-sm text-zinc-500">How much your score rises if you close each gap.</p>
          <div className="mt-5">{gaps.length > 0 ? <GapImpactChart gaps={gaps.slice(0, 8)} /> : <p className="text-sm text-zinc-500">No gaps for this job.</p>}</div>
          {gaps.length > 8 && <p className="mt-3 text-sm text-zinc-500">+ {gaps.length - 8} more smaller gaps on the recommendations page.</p>}
        </section>
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className={sectionTitle}>Next steps</h2>
            {gaps.length > 0 && <Link to={`/analyses/${analysis._id}/recommendations`} className="text-sm font-medium text-accent-600 hover:text-accent-700">All recommendations</Link>}
          </div>
          {gaps.length === 0 && <p className="mt-4 text-sm text-zinc-500">No gaps, so there is nothing to study for this job.</p>}
          <ul className="mt-2 divide-y divide-zinc-100">
            {gaps.slice(0, 3).map((rec) => (
              <li key={rec.id} className="group flex items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="font-medium text-zinc-900">{rec.skillName}</p>
                  <p className="mt-0.5 text-sm text-zinc-500">{rec.resource ? `${rec.resource.title} · ${rec.resource.provider} · ${rec.resource.hours} h` : 'No catalog course yet'}</p>
                </div>
                <a href={rec.resource ? rec.resource.url : rec.searchUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open course for ${rec.skillName}`}
                  className="shrink-0 rounded-md p-1.5 text-zinc-400 transition-all group-hover:translate-x-0.5 group-hover:text-accent-600 hover:bg-zinc-100">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

export default Dashboard;
