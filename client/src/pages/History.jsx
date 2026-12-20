import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Search, Trash2 } from 'lucide-react';
import { apiFetch } from '../api.js';
import Status from '../components/Status.jsx';
import JobSource from '../components/JobSource.jsx';

const LIMIT = 8;
const smallButton = 'rounded-md border border-zinc-300 px-3 py-1 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40';

// Page: Report History: stats, score chart, and a searchable, sortable, paged table (Module 8).
function History() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: LIMIT });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('date');
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0); // changing this number re-runs the effect (after a delete or a retry)

  // Load the stats and the current page of the table. Re-runs when search, sort or page change (Lab 14).
  useEffect(() => {
    async function load() {
      try {
        const query = `?search=${encodeURIComponent(search)}&sort=${sort}&page=${page}&limit=${LIMIT}`;
        const [s, list] = await Promise.all([apiFetch('/analyses/stats'), apiFetch(`/analyses${query}`)]);
        setStats(s.data);
        setItems(list.data);
        setMeta(list.meta);
        setStatus('ready');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    }
    load();
  }, [search, sort, page, reload]);

  // Search is applied when the form is submitted, and goes back to page 1.
  function handleSearch(event) {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  // Deletes one analysis after the user confirms. stopPropagation stops the row click from opening it.
  async function handleDelete(event, id) {
    event.stopPropagation();
    if (!window.confirm('Delete this analysis? This cannot be undone.')) return;
    try {
      await apiFetch(`/analyses/${id}`, { method: 'DELETE' });
      if (items.length === 1 && page > 1) setPage(page - 1);
      else setReload(reload + 1);
    } catch (err) {
      alert(err.message);
    }
  }

  if (status !== 'ready') return <Status status={status} error={error} onRetry={() => { setStatus('loading'); setReload(reload + 1); }} />;

  const pages = Math.max(1, Math.ceil(meta.total / meta.limit));
  const chartData = stats.overTime.map((point) => ({
    date: new Date(point.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    score: point.score,
    job: point.jobTitle,
  }));
  const numbers = [
    { label: 'Analyses', value: stats.totalScans },
    { label: 'Best score', value: stats.bestScore },
    { label: 'Average score', value: stats.averageScore },
  ];

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Report history</h1>
      <p className="mt-2 text-zinc-600">Every analysis you have run. Open one to see its results again.</p>

      <dl className="mt-10 grid grid-cols-3 gap-8 border-y border-zinc-200 py-8">
        {numbers.map((n) => (
          <div key={n.label}><dt className="text-sm text-zinc-500">{n.label}</dt><dd className="mt-1 text-2xl font-medium text-zinc-900">{n.value}</dd></div>
        ))}
      </dl>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-zinc-900">Score over time</h2>
        {chartData.length < 2 ? (
          <p className="mt-2 text-sm text-zinc-500">Run at least two analyses to see how your score changes.</p>
        ) : (
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#f4f4f5" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#71717a' }} tickLine={false} axisLine={{ stroke: '#e4e4e7' }} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fontSize: 12, fill: '#71717a' }} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => [`${value} / 100`, 'Score']}
                  labelFormatter={(label, payload) => (payload && payload[0] ? `${label} · ${payload[0].payload.job}` : label)} />
                <Line type="monotone" dataKey="score" stroke="#2754c5" strokeWidth={2} dot={{ r: 3, fill: '#2754c5' }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="mt-12">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">All analyses</h2>
          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearch} className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-zinc-400" aria-hidden="true" />
              <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search job or company" aria-label="Search job or company"
                className="w-56 rounded-md border border-zinc-300 py-1.5 pl-8 pr-3 text-sm focus:border-accent-500 focus:outline-none" />
            </form>
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort by"
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm focus:border-accent-500 focus:outline-none">
              <option value="date">Newest first</option>
              <option value="score">Highest score</option>
            </select>
          </div>
        </div>

        {items.length === 0 ? (
          <p className="mt-6 text-sm text-zinc-600">
            {search ? 'No analyses match your search.' : <>No analyses yet. <Link to="/resume" className="font-medium text-accent-600 hover:text-accent-700">Start your first one</Link>.</>}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 text-zinc-500">
                <tr><th className="py-2 font-normal">Date</th><th className="font-normal">Job</th><th className="font-normal">Score</th><th className="font-normal">Tier</th><th className="font-normal">Gaps</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {items.map((item) => (
                  <tr key={item._id} onClick={() => navigate(`/analyses/${item._id}`)} className="cursor-pointer transition-colors hover:bg-zinc-50">
                    <td className="whitespace-nowrap py-3 text-zinc-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 text-zinc-900">{item.jobTitle}{item.company && <span className="text-zinc-500"> · {item.company}</span>}<JobSource source={item.jobSource} url={item.jobSourceUrl} /></td>
                    <td className="font-medium text-zinc-900">{item.score}</td>
                    <td className="text-zinc-600">{item.tier}</td>
                    <td className="text-zinc-600">{item.skills.filter((s) => s.status !== 'matched').length}</td>
                    <td className="text-right">
                      <button onClick={(e) => handleDelete(e, item._id)} aria-label={`Delete analysis for ${item.jobTitle}`}
                        className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className="mt-4 flex items-center justify-between text-sm text-zinc-500">
          <span>{meta.total} total · page {meta.page} of {pages}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className={smallButton}>Previous</button>
            <button disabled={page >= pages} onClick={() => setPage(page + 1)} className={smallButton}>Next</button>
          </div>
        </footer>
      </section>
    </>
  );
}

export default History;
