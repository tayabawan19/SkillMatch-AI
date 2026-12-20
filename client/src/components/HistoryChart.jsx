import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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
  );
}

export default HistoryChart;
