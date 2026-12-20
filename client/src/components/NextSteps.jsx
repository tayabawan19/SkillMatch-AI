import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';

// Component: the dashboard's "Next steps": the best course for each of the top 3 gaps (Lab 13 props + map with key).
// "gaps" is one recommendation per skill gap, highest priority first; "analysisId" builds the link to all of them.
function NextSteps({ gaps, analysisId }) {
  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold text-zinc-900">Next steps</h2>
        {gaps.length > 0 && <Link to={`/analyses/${analysisId}/recommendations`} className="text-sm font-medium text-accent-600 hover:text-accent-700">All recommendations</Link>}
      </div>
      {gaps.length === 0 && <p className="mt-4 text-sm text-zinc-500">No gaps, so there is nothing to study for this job.</p>}
      <ul className="mt-2 divide-y divide-zinc-100">
        {gaps.slice(0, 3).map((rec) => (
          <li key={rec.id} className="group flex items-start justify-between gap-4 py-4">
            <div className="min-w-0">
              <p className="font-medium text-zinc-900">{rec.skillName}</p>
              <p className="mt-0.5 text-sm text-zinc-500">{rec.resource ? `${rec.resource.title} · ${rec.resource.provider} · ${rec.resource.hours} h` : 'No catalog course yet'}</p>
            </div>
            <a href={rec.resource ? rec.resource.url : rec.searchUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open course for ${rec.skillName}`}
              className="shrink-0 rounded-md p-1.5 text-zinc-400 transition-all group-hover:translate-x-0.5 group-hover:text-accent-600 hover:bg-zinc-100">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default NextSteps;
