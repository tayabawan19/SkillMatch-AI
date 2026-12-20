import { ExternalLink, Minus, Search, X } from 'lucide-react';

// Component: one skill gap with the courses our catalog has for it (Lab 13 props).
// "gap" is { skillName, kind, status, priority, impact, explanation, recs: [...] }.
// onToggle(rec) is called when a "Mark as enrolled" checkbox changes.
function RecommendationCard({ gap, onToggle }) {
  const StatusIcon = gap.status === 'missing' ? X : Minus;

  return (
    <li className="grid grid-cols-1 gap-x-10 gap-y-4 py-8 md:grid-cols-[1fr_1.3fr]">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
          <StatusIcon className={`h-4 w-4 ${gap.status === 'missing' ? 'text-red-600' : 'text-amber-500'}`} strokeWidth={2.5} aria-hidden="true" />
          {gap.skillName}
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          <span className="capitalize">{gap.kind}</span> · {gap.priority} priority · <span className="font-medium text-zinc-900">+{gap.impact} points</span> if closed
        </p>
        {gap.explanation && <p className="mt-3 text-sm leading-relaxed text-zinc-600">{gap.explanation}</p>}
      </div>

      <ul className="space-y-5">
        {gap.recs.map((rec) => (
          <li key={rec.id}>
            {rec.resource && (
              <>
                <a href={rec.resource.url} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent-600 hover:text-accent-700 hover:underline">
                  {rec.resource.title} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <p className="mt-0.5 text-sm text-zinc-500">
                  {rec.resource.provider} · {rec.resource.type} · {rec.resource.level} · {rec.resource.cost} · about {rec.resource.hours} h
                </p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
                  <input type="checkbox" checked={rec.enrolled} onChange={() => onToggle(rec)} className="h-4 w-4 accent-accent-600" /> Mark as enrolled
                </label>
              </>
            )}
            {rec.isSearch && (
              <>
                <a href={rec.searchUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:underline">
                  <Search className="h-3.5 w-3.5" aria-hidden="true" /> Search the web for {gap.skillName}
                </a>
                <p className="mt-0.5 text-sm text-zinc-500">Our catalog has no course for this skill yet. This is a search, not a recommendation.</p>
              </>
            )}
            {!rec.resource && !rec.isSearch && <p className="text-sm text-zinc-500">This course was removed from the catalog.</p>}
          </li>
        ))}
      </ul>
    </li>
  );
}

export default RecommendationCard;
