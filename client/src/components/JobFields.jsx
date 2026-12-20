import JobSource from './JobSource.jsx';

export const MAX_CHARS = 8000;
export const inputClass = 'mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-accent-500 focus:outline-none';

// Component: the job title, company and description inputs of the Target job form (Lab 13 controlled inputs).
// The page keeps the state; this component only shows it and reports changes through onChange and onClear.
// "picked" is the chosen posting, so a real posting shows where it came from.
function JobFields({ form, picked, onChange, onClear }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="title" className="text-sm font-medium text-zinc-900">Job title</label>
          <input id="title" name="title" value={form.title} onChange={onChange} maxLength="120" required className={inputClass} />
        </div>
        <div>
          <label htmlFor="company" className="text-sm font-medium text-zinc-900">Company <span className="font-normal text-zinc-500">(optional)</span></label>
          <input id="company" name="company" value={form.company} onChange={onChange} maxLength="120" className={inputClass} />
        </div>
      </div>
      <div className="mt-5 flex items-baseline justify-between">
        <label htmlFor="text" className="text-sm font-medium text-zinc-900">Job description</label>
        <button type="button" onClick={onClear} className="text-sm text-zinc-500 hover:text-zinc-900">Clear</button>
      </div>
      <textarea id="text" name="text" rows="16" value={form.text} onChange={onChange} maxLength={MAX_CHARS}
        placeholder="Paste the full job description, including the requirements" className={`${inputClass} leading-relaxed`} />
      <p className={`mt-1 text-xs ${form.text.length > MAX_CHARS - 500 ? 'text-amber-600' : 'text-zinc-500'}`}>
        {form.text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters, at least 100
      </p>
      {picked && <JobSource source={picked.source} url={picked.sourceUrl} className="mt-1" />}
    </>
  );
}

export default JobFields;
