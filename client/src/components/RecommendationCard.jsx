import Icon from './Icon.jsx';

// Colours for each priority: red border = High, amber = Medium, green = Low.
const LOOK = {
  High: { border: 'border-l-red-700', skill: 'bg-red-50 text-red-700', impact: 'bg-red-50 text-red-700', label: 'High Impact' },
  Medium: { border: 'border-l-amber-400', skill: 'bg-amber-50 text-amber-800', impact: 'bg-amber-50 text-amber-800', label: 'Medium Impact' },
  Low: { border: 'border-l-emerald-700', skill: 'bg-emerald-100 text-emerald-800', impact: 'bg-emerald-50 text-emerald-700', label: 'Quick Win' },
};

// Component: one recommendation card: the gap, why it matters, and the course from our catalog (Lab 13 props).
// onToggle is called when the "Mark as Enrolled" checkbox changes.
function RecommendationCard({ rec, onToggle }) {
  const look = LOOK[rec.priority] || LOOK.Low;
  const resource = rec.resource;

  return (
    <article className={`rounded-2xl border border-l-4 border-slate-200 bg-white p-5 shadow-sm ${look.border}`}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <span className={`flex items-center gap-1 rounded-md px-2 py-1 ${look.skill}`}>
            <Icon name={rec.status === 'missing' ? 'x' : 'alert'} className="h-3.5 w-3.5" /> {rec.skillName}
          </span>
          <span className={`rounded-md px-2 py-1 ${look.impact}`}>{look.label} (+{rec.impact}% match score)</span>
        </div>
        {resource && <span className="flex items-center gap-1 text-xs text-slate-600"><Icon name="zap" className="h-3.5 w-3.5" /> Est. {resource.hours} hours</span>}
      </header>

      <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Why this matters</h3>
      <p className="mt-1 text-sm text-slate-700">{rec.explanation || `This ${rec.kind} skill is ${rec.status} in your resume.`}</p>

      <div className="mt-4 flex flex-col gap-4 rounded-xl bg-slate-100 p-4 md:flex-row md:items-center">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600">
          <Icon name={resource ? 'school' : 'external'} className="h-5 w-5" />
        </span>
        <div className="flex-1">
          {resource && (
            <>
              <p className="text-xs text-slate-500">{resource.provider} · <span className="font-medium text-slate-700">{resource.type}</span> · {resource.level}</p>
              <p className="font-medium">{resource.title}</p>
              <p className="flex items-center gap-1 text-xs text-emerald-700"><Icon name="badge" className="h-3.5 w-3.5" /> {resource.cost} · {resource.hours} hours</p>
            </>
          )}
          {rec.isSearch && <p className="text-sm text-slate-600">No course in our catalog yet. This is a web search, not a recommended course.</p>}
          {!resource && !rec.isSearch && <p className="text-sm text-slate-600">This resource was removed from the catalog.</p>}
        </div>
        {resource && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={rec.enrolled} onChange={() => onToggle(rec)} className="h-4 w-4 accent-indigo-600" /> Mark as Enrolled
          </label>
        )}
        {(resource || rec.isSearch) && (
          <a href={resource ? resource.url : rec.searchUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            {resource ? 'View Course' : 'Search'} <Icon name="external" className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
}

export default RecommendationCard;
