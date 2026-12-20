import Icon from './Icon.jsx';

// Helper: share (0-100) of a list of skills that is matched (partial counts as half).
export function readiness(skills) {
  if (skills.length === 0) return 0;
  const points = skills.reduce((sum, s) => sum + (s.status === 'matched' ? 1 : s.status === 'partial' ? 0.5 : 0), 0);
  return Math.round((points / skills.length) * 100);
}

// Component: one "competency" card on the dashboard: % ready, a progress bar, and the skills in it (Lab 13 props).
export function CompetencyCard({ title, skills, color }) {
  const percent = readiness(skills);
  const matched = skills.filter((s) => s.status === 'matched');
  const gaps = skills.filter((s) => s.status !== 'matched');
  const bar = { green: 'bg-emerald-700', amber: 'bg-amber-400', indigo: 'bg-indigo-700' }[color];
  const badge = { green: 'bg-emerald-100 text-emerald-800', amber: 'bg-amber-100 text-amber-800', indigo: 'bg-indigo-100 text-indigo-800' }[color];

  return (
    <article className="rounded-2xl bg-slate-50 p-5">
      <header className="flex items-start justify-between gap-2">
        <h3 className="text-lg font-medium">{title}</h3>
        <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge}`}>{percent}% Ready</span>
      </header>
      <div className="mt-3 flex justify-between text-sm text-slate-600">
        <span>{matched.length} of {skills.length} matched</span>
        <span className="font-semibold text-slate-800">{percent} / 100</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-slate-200">
        <div className={`h-2 rounded-full ${bar}`} style={{ width: `${percent}%` }}></div>
      </div>
      <p className="mt-3 text-sm text-slate-600">
        <span className="font-semibold text-slate-800">Demonstrated: </span>
        {matched.length ? matched.map((s) => s.name).join(', ') : 'None yet.'}
      </p>
      {gaps.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {gaps.map((s) => (
            <li key={s.name} className={`rounded-md px-2 py-0.5 text-xs font-medium ${s.status === 'missing' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
              {s.name} {s.status === 'missing' ? 'Missing' : 'Partial'}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

// Component: one recommended course in the dashboard's action plan (Lab 13 props).
export function ActionPlanCard({ rec }) {
  const high = rec.priority === 'High';
  return (
    <article className={`flex flex-col rounded-xl border-l-4 bg-slate-50 p-5 ${high ? 'border-amber-700' : 'border-emerald-700'}`}>
      <header className="flex justify-between text-xs">
        <span className={`font-semibold uppercase tracking-wider ${high ? 'text-amber-800' : 'text-emerald-700'}`}>
          {rec.priority} priority · +{rec.impact} pts
        </span>
        {rec.resource && <span className="text-slate-500">~{rec.resource.hours} hrs</span>}
      </header>
      <h4 className="mt-2 text-lg font-medium leading-snug">{rec.resource ? rec.resource.title : `Learn ${rec.skillName}`}</h4>
      <p className="mt-1 flex-1 text-sm text-slate-600">
        Closes your <strong>{rec.skillName}</strong> gap{rec.resource ? ` with ${rec.resource.provider}.` : '. No catalog course yet, search the web.'}
      </p>
      <footer className="mt-4 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500">{rec.resource ? `${rec.resource.type} · ${rec.resource.cost}` : 'Web search'}</span>
        <a href={rec.resource ? rec.resource.url : rec.searchUrl} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">
          {rec.resource ? 'Start Module' : 'Search'} <Icon name="external" className="h-3.5 w-3.5" />
        </a>
      </footer>
    </article>
  );
}
