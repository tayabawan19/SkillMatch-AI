import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Chart colours are CSS variables, so the chart follows light / dark mode (hex after the comma = fallback).
const GRID = 'var(--color-zinc-100, #f4f4f5)';
const AXIS = 'var(--color-zinc-200, #e4e4e7)';
const MUTED = 'var(--color-zinc-500, #71717a)';
const ACCENT = 'var(--color-accent-600, #2754c5)';
const TOOLTIP = { background: 'var(--color-surface)', border: '1px solid var(--color-zinc-200)', borderRadius: 8, color: 'var(--color-zinc-900)' };

// Component: Recharts line chart of the score of every analysis, on the History page (Lab 13 props).
// "points" is [{ date, score, jobTitle }] oldest first, from GET /api/analyses/stats.
function HistoryChart({ points }) {
  const chartData = points.map((point) => ({
    date: new Date(point.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    score: point.score,
    job: point.jobTitle,
  }));

  return (
    <section className="mt-12">
      <h2 className="text-lg font-semibold text-zinc-900">Score over time</h2>
      {chartData.length < 2 ? (
        <p className="mt-2 text-sm text-zinc-500">Run at least two analyses to see how your score changes.</p>
      ) : (
        <div className="mt-6 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: MUTED }} tickLine={false} axisLine={{ stroke: AXIS }} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fontSize: 12, fill: MUTED }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={TOOLTIP} formatter={(value) => [`${value} / 100`, 'Score']}
                labelFormatter={(label, payload) => (payload && payload[0] ? `${label} · ${payload[0].payload.job}` : label)} />
              <Line type="monotone" dataKey="score" stroke={ACCENT} strokeWidth={2} dot={{ r: 3, fill: ACCENT }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default HistoryChart;
