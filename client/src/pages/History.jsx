import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { apiFetch } from '../api.js';
import Status from '../components/Status.jsx';

const LIMIT = 8;

// Page: Report History: score chart, stat tiles, and a searchable, sortable, paged table (Module 8).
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
  const [reload, setReload] = useState(0); // changing this number re-runs the effect (after a delete)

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

  if (status !== 'ready') return <Status status={status} error={error} />;

  const pages = Math.max(1, Math.ceil(meta.total / meta.limit));
  const chartData = stats.overTime.map((point) => ({
    date: new Date(point.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    score: point.score,
    job: point.jobTitle,
  }));
  const tiles = [
    { label: 'Total scans', value: stats.totalScans },
    { label: 'Best score', value: stats.bestScore },
    { label: 'Average score', value: stats.averageScore },
  ];

  return (
    <>
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Report History</h1>
        <p className="text-slate-500">All your past analyses. Click a row to open it.</p>
      </header>

      <section className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{tile.label}</p>
            <p className="mt-1 text-3xl font-bold">{tile.value}</p>
          </div>
        ))}
      </section>

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-semibold">Score over time</h2>
        {chartData.length < 2 ? (
          <p className="text-sm text-slate-500">Run at least two analyses to see your progress chart.</p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => [`${value} / 100`, 'Score']}
                  labelFormatter={(label, payload) => (payload && payload[0] ? `${label} · ${payload[0].payload.job}` : label)} />
                <Line type="monotone" dataKey="score" stroke="#42448f" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search job or company"
              aria-label="Search" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
            <button className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm text-white">Search</button>
          </form>
          <label className="text-sm">
            Sort by{' '}
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-2 py-1">
              <option value="date">Newest first</option>
              <option value="score">Highest score</option>
            </select>
          </label>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-slate-500">
            {search ? 'No analyses match your search.' : <>No analyses yet. <Link to="/resume" className="text-indigo-600 underline">Start one</Link>.</>}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-slate-500">
                <tr><th className="py-2">Date</th><th>Job</th><th>Score</th><th>Tier</th><th>Gaps</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} onClick={() => navigate(`/analyses/${item._id}`)} className="cursor-pointer border-b last:border-0 hover:bg-slate-50">
                    <td className="py-2 whitespace-nowrap">{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>{item.jobTitle}{item.company ? <span className="text-slate-500"> · {item.company}</span> : ''}</td>
                    <td className="font-semibold">{item.score}</td>
                    <td>{item.tier}</td>
                    <td>{item.skills.filter((s) => s.status !== 'matched').length}</td>
                    <td className="text-right">
                      <button onClick={(e) => handleDelete(e, item._id)} className="text-red-600 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className="mt-4 flex items-center justify-between text-sm">
          <span className="text-slate-500">{meta.total} total · page {meta.page} of {pages}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1 disabled:opacity-40">Previous</button>
            <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1 disabled:opacity-40">Next</button>
          </div>
        </footer>
      </section>
    </>
  );
}

export default History;
