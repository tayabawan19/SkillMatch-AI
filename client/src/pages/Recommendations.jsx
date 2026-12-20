import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { apiFetch, downloadReport } from '../api.js';
import Status from '../components/Status.jsx';
import RecommendationCard from '../components/RecommendationCard.jsx';

const FILTERS = ['All', 'High', 'Medium', 'Low'];

// Helper: puts recommendations for the same skill together, keeping the server's order (High priority first).
function groupBySkill(recs) {
  const groups = [];
  for (const rec of recs) {
    let group = groups.find((g) => g.skillName === rec.skillName);
    if (!group) {
      group = { skillName: rec.skillName, kind: rec.kind, status: rec.status, priority: rec.priority, impact: rec.impact, explanation: rec.explanation, recs: [] };
      groups.push(group);
    }
    group.recs.push(rec);
  }
  return groups;
}

// Page: learning resources for each skill gap, ordered by priority (Module 5).
// Works for /analyses/:id/recommendations, and for /recommendations (uses the latest analysis).
function Recommendations() {
  const { id } = useParams();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0); // "Try again" adds 1, which re-runs the effect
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
  }, [id, attempt]);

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

  if (status !== 'ready') return <Status status={status} error={error} onRetry={() => setAttempt(attempt + 1)} />;
  if (!data) {
    return (
      <section className="max-w-xl">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Recommendations</h1>
        <p className="mt-3 text-zinc-600">Run your first analysis, and we will suggest a course for every skill gap we find.</p>
        <Link to="/resume" className="mt-8 inline-block rounded-md bg-accent-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700">Upload your resume</Link>
      </section>
    );
  }

  const recs = data.recommendations;
  const allGaps = groupBySkill(recs);
  // Filter with array.filter (Lab 6/7): by priority, and by cost if "free only" is ticked.
  const shown = groupBySkill(recs.filter((rec) =>
    (priority === 'All' || rec.priority === priority) &&
    (!freeOnly || rec.isSearch || (rec.resource && rec.resource.cost !== 'Paid'))));
  const stats = [
    { label: 'Skill gaps', value: allGaps.length },
    { label: 'Free courses', value: recs.filter((rec) => rec.resource && rec.resource.cost !== 'Paid').length },
    { label: 'Marked as enrolled', value: recs.filter((rec) => rec.enrolled).length },
    { label: 'Score now → if all closed', value: `${data.score} → ${data.potentialScore || 100}` },
  ];

  return (
    <>
      <Link to={`/analyses/${data.analysisId}`} className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Match results
      </Link>
      <header className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Recommendations</h1>
          <p className="mt-2 text-zinc-600">Courses from our checked catalog for {data.jobTitle}{data.company ? ` at ${data.company}` : ''}, most important first.</p>
        </div>
        <button onClick={() => downloadReport(data.analysisId).catch((err) => alert(err.message))}
          className="inline-flex items-center gap-2 self-start rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 md:self-auto">
          <Download className="h-4 w-4" aria-hidden="true" /> Download PDF
        </button>
      </header>

      <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-zinc-200 py-8 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-sm text-zinc-500">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-medium text-zinc-900">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <nav className="mt-8 flex flex-wrap items-center gap-4" aria-label="Filters">
        <div className="inline-flex rounded-md border border-zinc-200 p-0.5">
          {FILTERS.map((p) => (
            <button key={p} onClick={() => setPriority(p)} aria-pressed={priority === p}
              className={`rounded px-3 py-1 text-sm transition-colors ${priority === p ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:text-zinc-900'}`}>
              {p === 'All' ? 'All' : `${p} priority`}
            </button>
          ))}
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
          <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} className="h-4 w-4 accent-accent-600" /> Free only
        </label>
      </nav>

      {allGaps.length === 0 && <p className="mt-8 text-zinc-600">You have no skill gaps for this job, so there is nothing to study.</p>}
      {allGaps.length > 0 && shown.length === 0 && <p className="mt-8 text-zinc-600">No recommendations match these filters.</p>}
      <ul className="mt-2 divide-y divide-zinc-200">
        {shown.map((gap) => <RecommendationCard key={gap.skillName} gap={gap} onToggle={toggleEnrolled} />)}
      </ul>
    </>
  );
}

export default Recommendations;
