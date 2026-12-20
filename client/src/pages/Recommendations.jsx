import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api.js';
import Status from '../components/Status.jsx';

const BADGES = { High: 'bg-red-100 text-red-700', Medium: 'bg-amber-100 text-amber-800', Low: 'bg-slate-100 text-slate-600' };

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
      <section className="rounded-xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold">No recommendations yet</h1>
        <p className="mt-2 text-slate-500">Run your first analysis to get learning resources for your skill gaps.</p>
        <Link to="/resume" className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2 font-semibold text-white">Upload Resume</Link>
      </section>
    );
  }

  // Filter with array.filter (Lab 6/7): by priority, and by cost if "free only" is ticked.
  const shown = data.recommendations.filter((rec) =>
    (priority === 'All' || rec.priority === priority) &&
    (!freeOnly || rec.isSearch || (rec.resource && rec.resource.cost !== 'Paid')));

  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Recommendations</h1>
        <p className="text-slate-500">
          For <Link to={`/analyses/${data.analysisId}`} className="text-indigo-600 hover:underline">{data.jobTitle}</Link> (current score {data.score}).
          "Impact" is how many points your score goes up if you close that one gap.
        </p>
      </header>

      <nav className="mb-6 flex flex-wrap items-center gap-2" aria-label="Filters">
        {['All', 'High', 'Medium', 'Low'].map((p) => (
          <button key={p} onClick={() => setPriority(p)}
            className={`rounded-full px-4 py-1.5 text-sm ${priority === p ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 shadow-sm'}`}>
            {p}
          </button>
        ))}
        <label className="ml-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} /> Free only
        </label>
      </nav>

      {shown.length === 0 && <p className="text-slate-500">No recommendations match these filters.</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((rec) => (
          <article key={rec.id} className="flex flex-col rounded-xl bg-white p-5 shadow-sm">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-bold">{rec.skillName}</h2>
              <span className={`rounded px-2 py-0.5 text-xs font-semibold ${BADGES[rec.priority] || ''}`}>{rec.priority}</span>
            </header>
            <p className="mt-1 text-xs text-slate-500">{rec.kind} skill · {rec.status} · impact +{rec.impact} points</p>
            <p className="mt-2 text-sm text-slate-600">{rec.explanation}</p>

            {rec.resource && (
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
                <p className="font-semibold">{rec.resource.title}</p>
                <p className="text-slate-500">{rec.resource.provider} · {rec.resource.cost} · about {rec.resource.hours} h · {rec.resource.level}</p>
              </div>
            )}
            {rec.isSearch && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">No course in our catalog yet. This is a web search, not a recommended course.</p>}
            {!rec.resource && !rec.isSearch && <p className="mt-3 text-sm text-slate-500">This resource was removed from the catalog.</p>}

            <footer className="mt-auto flex items-center justify-between pt-4">
              {rec.resource && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={rec.enrolled} onChange={() => toggleEnrolled(rec)} /> Mark as enrolled
                </label>
              )}
              {(rec.resource || rec.isSearch) && (
              <a href={rec.resource ? rec.resource.url : rec.searchUrl} target="_blank" rel="noopener noreferrer"
                className="ml-auto rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700">
                {rec.resource ? 'View Course' : 'Search'}
              </a>
              )}
            </footer>
          </article>
        ))}
      </div>
    </>
  );
}

export default Recommendations;
