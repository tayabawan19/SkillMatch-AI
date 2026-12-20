import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, getUser, downloadReport } from '../api.js';
import Status from '../components/Status.jsx';
import ScoreDonut from '../components/ScoreDonut.jsx';
import Icon from '../components/Icon.jsx';
import { CompetencyCard, ActionPlanCard } from '../components/DashboardCards.jsx';

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm';
const label = 'text-xs font-semibold uppercase tracking-wider text-slate-500';

// Page: Dashboard: the latest analysis as score cards, competency breakdown and action plan (Lab 14 status pattern).
function Dashboard() {
  const user = getUser();
  const firstName = user ? user.name.split(' ')[0] : '';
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
          setRecs(recommendations.data.recommendations);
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

  if (!analysis) {
    return (
      <section className={`${card} p-10 text-center`}>
        <h1 className="text-3xl font-bold">Welcome, {firstName}!</h1>
        <p className="mx-auto mt-3 max-w-md text-slate-500">
          Upload your resume, pick a job description, and see which skills you already have and which ones to learn next.
        </p>
        <Link to="/resume" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 font-medium text-white hover:bg-indigo-700">
          <Icon name="upload" /> Upload Resume
        </Link>
      </section>
    );
  }

  const skills = analysis.skills;
  const matched = skills.filter((s) => s.status === 'matched').length;
  const partial = skills.filter((s) => s.status === 'partial').length;
  const topGap = recs[0];
  const totalHours = recs.reduce((sum, rec) => sum + (rec.resource ? rec.resource.hours : 0), 0);
  const courses = recs.filter((rec) => rec.resource).length;

  return (
    <>
      <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Diagnostic pulse <span className="font-normal normal-case tracking-normal text-slate-500">· Last updated {new Date(analysis.createdAt).toLocaleString()}</span>
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">Welcome back, {firstName}!</h1>
          <p className="mt-2 text-slate-600">
            Here is your Career-Readiness Diagnostic for <strong>{analysis.jobTitle}</strong>
            {analysis.company && <> at <span className="text-indigo-700">{analysis.company}</span></>}.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => downloadReport(analysis._id).catch((err) => alert(err.message))}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm hover:bg-slate-50">
            <Icon name="download" className="h-4 w-4" /> Export
          </button>
          <Link to="/job" className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            <Icon name="refresh" className="h-4 w-4" /> Re-analyze
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        <div className="space-y-5">
          <section className={card}>
            <div className="flex items-start justify-between"><h2 className={label}>Skills matched</h2>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">{skills.length ? Math.round((matched / skills.length) * 100) : 0}% coverage</span></div>
            <p className="mt-3 text-3xl font-bold">{matched} <span className="text-lg font-normal">/ {skills.length} target</span></p>
            <p className="mt-1 text-sm text-slate-600">{matched} full matches, {partial} partial competencies.</p>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="bg-emerald-700" style={{ width: `${(matched / skills.length) * 100}%` }}></div>
              <div className="bg-amber-400" style={{ width: `${(partial / skills.length) * 100}%` }}></div>
            </div>
          </section>
          <section className={card}>
            <h2 className={label}>Role fit tier</h2>
            <p className="mt-3 flex items-center gap-2 text-2xl font-semibold text-emerald-800"><Icon name="badge" className="h-6 w-6" />{analysis.tier}</p>
            <p className="mt-2 text-sm text-slate-600">Score {analysis.score} / 100, computed from {skills.length} job skills.</p>
          </section>
        </div>

        <section className={`${card} flex flex-col items-center justify-center text-center lg:col-span-2`}>
          <h2 className={`${label} tracking-[0.2em]`}>Aggregate career readiness index</h2>
          <div className="my-4"><ScoreDonut score={analysis.score} /></div>
          <p className="max-w-sm text-sm text-slate-600">
            Closing every gap below would raise your score to <strong>{analysis.potentialScore || 100}%</strong>.
          </p>
        </section>

        <div className="space-y-5">
          <section className={card}>
            <div className="flex items-start justify-between"><h2 className={label}>Top skill gap</h2>
              {topGap && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">+{topGap.impact} boost</span>}</div>
            <p className="mt-3 text-xl font-semibold">{topGap ? topGap.skillName : 'No gaps'}</p>
            <p className="mt-1 line-clamp-3 text-sm text-slate-600">{topGap ? topGap.explanation : 'You meet every skill in this job.'}</p>
            {topGap && (
              <Link to={`/analyses/${analysis._id}/recommendations`} className="mt-3 flex items-center justify-center gap-1 rounded-lg bg-slate-100 py-2 text-sm font-medium text-indigo-700 hover:bg-slate-200">
                Bridge Gap <Icon name="arrow" className="h-4 w-4" />
              </Link>
            )}
          </section>
          <section className={card}>
            <h2 className={label}>Est. prep time</h2>
            <p className="mt-3 text-3xl font-bold">{totalHours} <span className="text-lg font-normal">hours</span></p>
            <p className="mt-2 flex items-center gap-1 text-sm text-slate-600"><Icon name="clock" className="h-4 w-4" /> {courses} courses curated for your gaps</p>
          </section>
        </div>
      </div>

      <section className={`${card} mt-6 p-6`}>
        <h2 className="text-2xl font-medium">Competency Differential Breakdown</h2>
        <p className="text-sm text-slate-500">How much of each group of job skills your resume already shows.</p>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          <CompetencyCard title="Required Skills" skills={skills.filter((s) => s.kind === 'required')} color="green" />
          <CompetencyCard title="Preferred Skills" skills={skills.filter((s) => s.kind === 'preferred')} color="amber" />
          <CompetencyCard title="All Job Skills" skills={skills} color="indigo" />
        </div>
      </section>

      <section className={`${card} mt-6 p-6`}>
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-medium"><Icon name="sparkles" /> Targeted Action Plan (Recommended Next Steps)</h2>
          <span className="text-xs text-slate-500">{recs.length} courses for your gaps</span>
        </header>
        {recs.length === 0 && <p className="mt-4 text-sm text-slate-500">No gaps, so nothing to recommend. Great work!</p>}
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {recs.slice(0, 2).map((rec) => <ActionPlanCard key={rec.id} rec={rec} />)}
        </div>
        {recs.length > 2 && (
          <Link to={`/analyses/${analysis._id}/recommendations`} className="mt-4 inline-block text-sm font-medium text-indigo-700 hover:underline">
            View all {recs.length} recommended courses →
          </Link>
        )}
      </section>
    </>
  );
}

export default Dashboard;
