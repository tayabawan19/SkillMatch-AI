import Icon from './Icon.jsx';

// Component: a titled list of job cards the user can click to fill the form (Lab 13 props + map with key).
// onDelete is optional: when given, each card gets a delete button.
function JobList({ title, note, jobs, selectedId, onPick, onDelete, emptyText }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-medium"><Icon name="target" className="h-5 w-5 text-indigo-700" /> {title}</h2>
          {note && <p className="text-sm text-slate-500">{note}</p>}
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{jobs.length}</span>
      </header>

      <ul className="mt-4 space-y-3">
        {jobs.map((job) => {
          const selected = selectedId === job._id;
          const tags = job.extracted ? job.extracted.required.slice(0, 4) : [];
          return (
            <li key={job._id} className="relative">
              <button type="button" onClick={() => onPick(job)}
                className={`w-full rounded-xl border p-4 text-left ${selected ? 'border-2 border-indigo-600 bg-white' : 'border-slate-200 bg-slate-50 hover:border-indigo-300'}`}>
                {selected && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-medium text-white">
                    <Icon name="check" className="h-3 w-3" /> Selected
                  </span>
                )}
                <p className="truncate pr-20 font-medium">{job.title}</p>
                {job.company && <p className="text-sm text-slate-500">{job.company}</p>}
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{job.text}</p>
                {tags.length > 0 && (
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    {tags.map((tag) => <span key={tag} className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-indigo-800">{tag}</span>)}
                  </span>
                )}
              </button>
              {onDelete && (
                <button type="button" onClick={() => onDelete(job._id)} aria-label={`Delete ${job.title}`}
                  className="absolute bottom-3 right-3 rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600">
                  <Icon name="trash" className="h-4 w-4" />
                </button>
              )}
            </li>
          );
        })}
        {jobs.length === 0 && <li className="text-sm text-slate-500">{emptyText}</li>}
      </ul>
    </section>
  );
}

export default JobList;
