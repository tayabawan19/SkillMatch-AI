import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, getUser } from '../api.js';
import Status from '../components/Status.jsx';
import ScoreDonut from '../components/ScoreDonut.jsx';

// Helper: share (0-100) of skills of one kind that are matched (partial counts as half), for the progress bars.
function kindProgress(skills, kind) {
  const list = skills.filter((s) => s.kind === kind);
  if (list.length === 0) return null;
  const points = list.reduce((sum, s) => sum + (s.status === 'matched' ? 1 : s.status === 'partial' ? 0.5 : 0), 0);
  return { percent: Math.round((points / list.length) * 100), matched: list.filter((s) => s.status === 'matched').length, total: list.length };
}

// Page: Dashboard: summary of the latest analysis, or a friendly empty state (Lab 14 status pattern).
function Dashboard() {
  const user = getUser();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [recs, setRecs] = useState([]);

  // Load the newest analysis and its recommendations.
  useEffect(() => {
    async function load() {
      try {
        const latest = await apiFetch('/analyses?limit=1');
        if (latest.data.length > 0) {
          const id = latest.data[0]._id;
          const [full, recommendations] = await Promise.all([apiFetch(`/analyses/${id}`), apiFetch(`/analyses/${id}/recommendations`)]);
          setAnalysis(full.data);
          setRecs(recommendations.data.recommendations.slice(0, 2));
        }
        setStatus('ready');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    }
    load();
  }, []);

  if (status !== 'ready') return <Status status={status} error={error} />;

  const greeting = <h1 className="mb-6 text-2xl font-bold">Welcome{user ? `, ${user.name.split(' ')[0]}` : ''}</h1>;

  if (!analysis) {
    return (
      <>
        {greeting}
        <section className="rounded-xl bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-semibold">Let's check your job readiness</h2>
          <p className="mx-auto mt-2 max-w-md text-slate-500">
            Upload your resume, pick a job description, and see which skills you already have and which ones to learn next.
          </p>
          <Link to="/resume" className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700">
            Upload Resume
          </Link>
        </section>
      </>
    );
  }

  const order = { High: 0, Medium: 1, Low: 2 };
  const gaps = analysis.skills.filter((s) => s.status !== 'matched').sort((a, b) => order[a.priority] - order[b.priority]);
  const matched = analysis.skills.filter((s) => s.status === 'matched').length;
  const bars = [
    { label: 'Required skills', data: kindProgress(analysis.skills, 'required') },
    { label: 'Preferred skills', data: kindProgress(analysis.skills, 'preferred') },
  ];

  return (
    <>
      {greeting}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <section className="flex flex-col items-center rounded-xl bg-white p-6 shadow-sm">
          <h2 className="self-start font-semibold">Latest score</h2>
          <ScoreDonut score={analysis.score} />
          <p className="mt-2 text-lg font-semibold text-indigo-700">{analysis.tier}</p>
          <Link to={`/analyses/${analysis._id}`} className="mt-1 text-center text-sm text-slate-500 hover:underline">{analysis.jobTitle}</Link>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold">At a glance</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Skills matched</dt><dd className="font-semibold">{matched} of {analysis.skills.length}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Gaps to close</dt><dd className="font-semibold">{gaps.length}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Top gap</dt><dd className="font-semibold">{gaps[0] ? `${gaps[0].name} (${gaps[0].priority})` : 'None'}</dd></div>
          </dl>
          <div className="mt-6 space-y-4">
            {bars.filter((bar) => bar.data).map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-sm"><span>{bar.label}</span><span className="text-slate-500">{bar.data.matched}/{bar.data.total} matched</span></div>
                <div className="mt-1 h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${bar.data.percent}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm md:col-span-2 lg:col-span-1">
          <h2 className="font-semibold">Next steps</h2>
          {recs.length === 0 && <p className="mt-3 text-sm text-slate-500">No gaps, so nothing to recommend. Great work!</p>}
          <ul className="mt-3 space-y-3">
            {recs.map((rec) => (
              <li key={rec.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                <p className="font-semibold">{rec.skillName} <span className="font-normal text-slate-500">· {rec.priority} · +{rec.impact} pts</span></p>
                <p className="text-slate-600">{rec.resource ? `${rec.resource.title} (${rec.resource.provider})` : 'Search for tutorials'}</p>
              </li>
            ))}
          </ul>
          <Link to={`/analyses/${analysis._id}/recommendations`} className="mt-4 inline-block text-sm font-semibold text-indigo-600 hover:underline">
            All recommendations →
          </Link>
        </section>
      </div>
      <p className="mt-6">
        <Link to="/job" className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">Run a new analysis</Link>
      </p>
    </>
  );
}

export default Dashboard;
