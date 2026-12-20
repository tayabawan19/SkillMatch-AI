import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch, downloadReport } from '../api.js';
import Status from '../components/Status.jsx';
import ScoreDonut from '../components/ScoreDonut.jsx';
import RecommendationCard from '../components/RecommendationCard.jsx';
import Icon from '../components/Icon.jsx';

// Page: learning resources for each skill gap, ordered by priority (Module 5).
// Works for /analyses/:id/recommendations, and for /recommendations (uses the latest analysis).
function Recommendations() {
  const { id } = useParams();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [priority, setPriority] = useState('All');
  const [freeOnly, setFreeOnly] = useState(false);

  // Load the recommendations (first finding the latest analysis if no id is in the URL).
  useEffect(() => {
    async function load() {
      setStatus('loading');
      try {
        let analysisId = id;
        if (!analysisId) {
          const latest = await apiFetch('/analyses?limit=1');
          if (latest.data.length === 0) {
            setData(null);
            setStatus('ready');
            return;
          }
          analysisId = latest.data[0]._id;
        }
        const json = await apiFetch(`/analyses/${analysisId}/recommendations`);
        setData(json.data);
        setStatus('ready');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    }
    load();
  }, [id]);

  // Saves the "enrolled" checkbox to the server, then updates the list on screen.
  async function toggleEnrolled(rec) {
    try {
      await apiFetch(`/analyses/${data.analysisId}/recommendations/${rec.id}`, { method: 'PATCH', body: { enrolled: !rec.enrolled } });
      const updated = data.recommendations.map((r) => (r.id === rec.id ? { ...r, enrolled: !r.enrolled } : r));
      setData({ ...data, recommendations: updated });
    } catch (err) {
      alert(err.message);
    }
  }

  if (status !== 'ready') return <Status status={status} error={error} />;
  if (!data) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-2xl font-bold">No recommendations yet</h1>
        <p className="mt-2 text-slate-500">Run your first analysis to get learning resources for your skill gaps.</p>
        <Link to="/resume" className="mt-5 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white">Upload Resume</Link>
      </section>
    );
  }

  const recs = data.recommendations;
  const countOf = (p) => recs.filter((rec) => rec.priority === p).length;
  const hours = recs.reduce((sum, rec) => sum + (rec.resource ? rec.resource.hours : 0), 0);
  const free = recs.filter((rec) => rec.resource && rec.resource.cost !== 'Paid').length;
  const tiles = [
    { value: new Set(recs.map((rec) => rec.skillName)).size, label: 'Identified gaps', icon: 'alert', color: 'bg-red-100 text-red-700' },
    { value: `${hours} hrs`, label: 'Estimated study time', icon: 'clock', color: 'bg-indigo-100 text-indigo-700' },
    { value: recs.filter((rec) => rec.enrolled).length, label: 'Marked as enrolled', icon: 'badge', color: 'bg-amber-100 text-amber-700' },
    { value: `${free} free`, label: 'Free or free-audit courses', icon: 'school', color: 'bg-emerald-100 text-emerald-700' },
  ];
  // Filter with array.filter (Lab 6/7): by priority, and by cost if "free only" is ticked.
  const shown = recs.filter((rec) =>
    (priority === 'All' || rec.priority === priority) &&
    (!freeOnly || rec.isSearch || (rec.resource && rec.resource.cost !== 'Paid')));

  return (
    <>
      <header className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs text-slate-500">
            <span className="rounded bg-indigo-50 px-2 py-0.5 font-semibold uppercase tracking-wider text-indigo-700">Target role strategy</span> · {data.jobTitle}{data.company ? ` at ${data.company}` : ''}
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">Personalized Skill-Gap Recommendations</h1>
          <p className="mt-2 text-slate-600">Learning resources from our checked catalog to close your skill gaps for {data.jobTitle}.</p>
        </div>
        <button onClick={() => downloadReport(data.analysisId).catch((err) => alert(err.message))}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">
          <Icon name="download" className="h-4 w-4" /> Download Full Report as PDF
        </button>
      </header>

      <section className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tile.color}`}><Icon name={tile.icon} /></span>
            <div><p className="text-2xl font-semibold">{tile.value}</p><p className="text-sm text-slate-500">{tile.label}</p></div>
          </div>
        ))}
      </section>

      <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <ScoreDonut score={data.score} size={64} />
          <div>
            <h2 className="font-medium">Target Candidate Readiness Index</h2>
            <p className="text-sm text-slate-500">
              Current: {data.score}% · Potential after completing all recommendations: <span className="font-medium text-emerald-700">{data.potentialScore || 100}% match</span>
            </p>
          </div>
        </div>
        <nav className="flex flex-wrap items-center gap-2" aria-label="Filters">
          {['All', 'High', 'Medium', 'Low'].map((p) => (
            <button key={p} onClick={() => setPriority(p)}
              className={`rounded-full border px-3 py-1 text-sm ${priority === p ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {p === 'All' ? `All (${recs.length})` : `${p} (${countOf(p)})`}
            </button>
          ))}
          <label className="ml-1 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} className="accent-indigo-600" /> Free only
          </label>
        </nav>
      </section>

      {shown.length === 0 && <p className="text-slate-500">No recommendations match these filters.</p>}
      <div className="space-y-5">
        {shown.map((rec) => <RecommendationCard key={rec.id} rec={rec} onToggle={toggleEnrolled} />)}
      </div>
      <p className="mt-6 text-sm text-slate-500">
        "+% match score" is how many points your score goes up if you close that one gap. <Link to={`/analyses/${data.analysisId}`} className="text-indigo-700 hover:underline">Back to match results</Link>
      </p>
    </>
  );
}

export default Recommendations;
