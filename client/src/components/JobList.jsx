// Component: a titled list of jobs the user can click to fill the form (Lab 13 props + map with key).
// onDelete is optional: when given, each job gets a delete (×) button.
function JobList({ title, note, jobs, selectedId, onPick, onDelete, emptyText }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-semibold">{title}</h2>
      {note && <p className="text-xs text-slate-500">{note}</p>}
      <ul className="mt-3 space-y-2">
        {jobs.map((job) => (
          <li key={job._id} className="flex gap-2">
            <button type="button" onClick={() => onPick(job)}
              className={`flex-1 rounded-lg border px-3 py-2 text-left text-sm hover:border-indigo-400 ${
                selectedId === job._id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}>
              {job.title}{job.company && !job.isSample ? ` · ${job.company}` : ''}
            </button>
            {onDelete && (
              <button type="button" onClick={() => onDelete(job._id)} aria-label={`Delete ${job.title}`}
                className="px-2 text-slate-400 hover:text-red-600">×</button>
            )}
          </li>
        ))}
        {jobs.length === 0 && <li className="text-sm text-slate-500">{emptyText}</li>}
      </ul>
    </section>
  );
}

export default JobList;
