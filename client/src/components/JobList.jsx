import { Trash2 } from 'lucide-react';

// Component: a titled list of jobs the user can click to fill the form (Lab 13 props + map with key).
// onDelete is optional: when given, each row gets a delete button.
function JobList({ title, note, jobs, selectedId, onPick, onDelete, emptyText }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-zinc-900">{title} <span className="font-sans text-sm font-normal text-zinc-500">{jobs.length}</span></h2>
      {note && <p className="mt-1 text-sm text-zinc-500">{note}</p>}
      <ul className="mt-3 divide-y divide-zinc-100 border-y border-zinc-100">
        {jobs.map((job) => {
          const selected = selectedId === job._id;
          const tags = job.extracted ? job.extracted.required.slice(0, 4) : [];
          return (
            <li key={job._id} className="flex items-start gap-1">
              <button type="button" onClick={() => onPick(job)} aria-pressed={selected}
                className={`-mx-2 flex-1 rounded-md px-2 py-3 text-left transition-colors ${selected ? 'bg-accent-50' : 'hover:bg-zinc-50'}`}>
                <span className={`block text-sm font-medium ${selected ? 'text-accent-700' : 'text-zinc-900'}`}>{job.title}</span>
                {job.company && <span className="block text-xs text-zinc-500">{job.company}</span>}
                {tags.length > 0 && <span className="mt-1 block text-xs text-zinc-500">{tags.join(' · ')}</span>}
              </button>
              {onDelete && (
                <button type="button" onClick={() => onDelete(job._id)} aria-label={`Delete ${job.title}`}
                  className="mt-2.5 rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {jobs.length === 0 && <p className="mt-3 text-sm text-zinc-500">{emptyText}</p>}
    </section>
  );
}

export default JobList;
