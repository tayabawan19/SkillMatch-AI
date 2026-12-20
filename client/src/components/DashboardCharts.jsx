import PieChart from './PieChart.jsx';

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
          <line x1={PAD.left} x2={W - PAD.right} y1={yOf(v)} y2={yOf(v)} className="stroke-zinc-100" />
          <text x={PAD.left - 8} y={yOf(v) + 4} textAnchor="end" fontSize="11" className="fill-zinc-400">{v}</text>
        </g>
      ))}
      {last.length > 1 && <path d={area} fillOpacity="0.07" className="animate-rise fill-accent-600" />}
      {last.length > 1 && (
        <path d={line} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
          pathLength="1" strokeDasharray="1" className="animate-draw stroke-accent-600" />
      )}
      {last.map((p, i) => (
        <g key={i} className="animate-rise" style={{ animationDelay: `${300 + i * 80}ms` }}>
          <circle cx={xOf(i)} cy={yOf(p.score)} r={i === last.length - 1 ? 5 : 3.5} strokeWidth="2" className="stroke-accent-600" style={{ fill: 'var(--page-bg)' }}>
            <title>{`${shortDate(p.date)} · ${p.jobTitle}: ${p.score}`}</title>
          </circle>
          {(i === 0 || i === last.length - 1) && (
            <text x={xOf(i)} y={H - 8} textAnchor={last.length === 1 ? 'middle' : i === 0 ? 'start' : 'end'} fontSize="11" className="fill-zinc-500">{shortDate(p.date)}</text>
          )}
        </g>
      ))}
      <text x={xOf(last.length - 1)} y={yOf(last[last.length - 1].score) - 12} textAnchor="middle" fontSize="13" fontWeight="600" className="fill-zinc-900">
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

// Component: two pie charts for the latest analysis: skill status, and the gaps by priority (Lab 13 props).
// Every number is counted from analysis.skills, which comes from the database.
export function SkillPies({ skills }) {
  const count = (list, key, value) => list.filter((skill) => skill[key] === value).length;
  const gaps = skills.filter((skill) => skill.status !== 'matched');
  const statusSlices = [
    { label: 'Matched', value: count(skills, 'status', 'matched'), fill: 'fill-green-600', dot: 'bg-green-600' },
    { label: 'Partially met', value: count(skills, 'status', 'partial'), fill: 'fill-amber-500', dot: 'bg-amber-500' },
    { label: 'Missing', value: count(skills, 'status', 'missing'), fill: 'fill-red-600', dot: 'bg-red-600' },
  ];
  const prioritySlices = [
    { label: 'High priority', value: count(gaps, 'priority', 'High'), fill: 'fill-accent-700', dot: 'bg-accent-700' },
    { label: 'Medium priority', value: count(gaps, 'priority', 'Medium'), fill: 'fill-accent-500', dot: 'bg-accent-500' },
    { label: 'Low priority', value: count(gaps, 'priority', 'Low'), fill: 'fill-accent-200', dot: 'bg-accent-200' },
  ];

  return (
    <>
      <PieChart title="Skill status" note="How many of the job's skills your resume covers." slices={statusSlices} emptyText="No skills in this job." />
      <PieChart title="Gaps by priority" note="Which of your gaps to work on first." slices={prioritySlices} emptyText="No gaps: every skill is matched." />
    </>
  );
}
