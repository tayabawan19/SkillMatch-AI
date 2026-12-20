// Chart size inside the SVG's own coordinate system (the SVG then scales to the card width).
const W = 600;
const H = 220;
const PAD = { left: 34, right: 16, top: 16, bottom: 30 };

// Component: line chart of the score of each past analysis, drawn with plain SVG (Lab 3 SVG + Lab 13 props).
// "points" is [{ date, score, jobTitle }] oldest first. The line draws itself once (animate-draw in index.css).
export function ScoreTrend({ points }) {
  const last = points.slice(-10); // the 10 most recent analyses keep the chart readable
  // Helpers that turn an index / a score into SVG coordinates.
  const xOf = (i) => PAD.left + (last.length === 1 ? (W - PAD.left - PAD.right) / 2 : (i / (last.length - 1)) * (W - PAD.left - PAD.right));
  const yOf = (score) => PAD.top + (1 - score / 100) * (H - PAD.top - PAD.bottom);
  const line = last.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(p.score)}`).join(' ');
  const area = `${line} L ${xOf(last.length - 1)} ${yOf(0)} L ${xOf(0)} ${yOf(0)} Z`;
  const shortDate = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Score over time, latest ${last[last.length - 1].score}`}>
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={PAD.left} x2={W - PAD.right} y1={yOf(v)} y2={yOf(v)} stroke="#f4f4f5" />
          <text x={PAD.left - 8} y={yOf(v) + 4} textAnchor="end" fontSize="11" fill="#a1a1aa">{v}</text>
        </g>
      ))}
      {last.length > 1 && <path d={area} fill="#2754c5" fillOpacity="0.07" className="animate-rise" />}
      {last.length > 1 && (
        <path d={line} fill="none" stroke="#2754c5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
          pathLength="1" strokeDasharray="1" className="animate-draw" />
      )}
      {last.map((p, i) => (
        <g key={i} className="animate-rise" style={{ animationDelay: `${300 + i * 80}ms` }}>
          <circle cx={xOf(i)} cy={yOf(p.score)} r={i === last.length - 1 ? 5 : 3.5} fill="#fff" stroke="#2754c5" strokeWidth="2">
            <title>{`${shortDate(p.date)} · ${p.jobTitle}: ${p.score}`}</title>
          </circle>
          {(i === 0 || i === last.length - 1) && (
            <text x={xOf(i)} y={H - 8} textAnchor={last.length === 1 ? 'middle' : i === 0 ? 'start' : 'end'} fontSize="11" fill="#71717a">{shortDate(p.date)}</text>
          )}
        </g>
      ))}
      <text x={xOf(last.length - 1)} y={yOf(last[last.length - 1].score) - 12} textAnchor="middle" fontSize="13" fontWeight="600" fill="#18181b">
        {last[last.length - 1].score}
      </text>
    </svg>
  );
}

// Component: horizontal bars showing how many points each gap would add if closed (Lab 13 props).
// "gaps" is [{ skillName, impact, status }]. Each bar grows from the left, one after another.
export function GapImpactChart({ gaps }) {
  const max = Math.max(...gaps.map((g) => g.impact), 1);
  return (
    <ul className="space-y-3">
      {gaps.map((gap, i) => (
        <li key={gap.skillName} className="grid grid-cols-[8rem_1fr_2.5rem] items-center gap-3 text-sm">
          <span className="truncate text-zinc-700" title={gap.skillName}>{gap.skillName}</span>
          <span className="h-2.5 rounded-full bg-zinc-100">
            <span className={`block h-2.5 origin-left animate-grow rounded-full ${gap.status === 'missing' ? 'bg-red-600' : 'bg-amber-500'}`}
              style={{ width: `${(gap.impact / max) * 100}%`, animationDelay: `${200 + i * 90}ms` }}></span>
          </span>
          <span className="text-right font-medium tabular-nums text-zinc-900">+{gap.impact}</span>
        </li>
      ))}
    </ul>
  );
}
