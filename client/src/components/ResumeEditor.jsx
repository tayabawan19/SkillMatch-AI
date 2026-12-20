import { useState } from 'react';
import { Plus, X } from 'lucide-react';

const heading = 'text-lg font-semibold text-zinc-900';
// Inputs look like plain text until hovered or clicked, so the preview reads like a document.
const field = 'w-full rounded px-1.5 py-0.5 -mx-1.5 transition-colors hover:bg-zinc-50 focus:bg-surface focus:outline-none focus:ring-1 focus:ring-accent-500';

// Component: lets the student check and edit what the AI read from their resume (Lab 13 props + state).
// "parsed" is the data, "onChange" is called with the new data after every edit.
function ResumeEditor({ parsed, onChange }) {
  const [newSkill, setNewSkill] = useState('');

  // Removes one skill chip by its position in the list.
  function removeSkill(index) {
    onChange({ ...parsed, skills: parsed.skills.filter((skill, i) => i !== index) });
  }

  // Adds the typed skill if it is not empty and not already in the list.
  function addSkill(event) {
    event.preventDefault();
    const name = newSkill.trim();
    const exists = parsed.skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase());
    if (!name || exists) return;
    onChange({ ...parsed, skills: [...parsed.skills, { name, category: 'Other', evidence: 'Added by student' }] });
    setNewSkill('');
  }

  // Changes one field of one experience or education item. listName is 'experience' or 'education'.
  function editItem(listName, index, key, value) {
    const list = parsed[listName].map((item, i) => (i === index ? { ...item, [key]: value } : item));
    onChange({ ...parsed, [listName]: list });
  }

  return (
    <div className="space-y-12">
      <section>
        <h2 className={heading}>Skills <span className="font-sans text-sm font-normal text-zinc-500">{parsed.skills.length}</span></h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {parsed.skills.map((skill, index) => (
            <li key={skill.name} title={skill.evidence} className="flex items-center gap-1 rounded-md bg-zinc-100 py-1 pl-2.5 pr-1.5 text-sm text-zinc-800">
              {skill.name}
              <button type="button" onClick={() => removeSkill(index)} aria-label={`Remove ${skill.name}`}
                className="rounded p-0.5 text-zinc-400 transition-colors hover:bg-zinc-200 hover:text-zinc-900">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={addSkill} className="mt-4 flex max-w-sm items-center gap-2">
          <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Add a missing skill" maxLength="60" aria-label="New skill"
            className="flex-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-accent-500 focus:outline-none" />
          <button className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add
          </button>
        </form>
      </section>

      <section>
        <h2 className={heading}>Experience <span className="font-sans text-sm font-normal text-zinc-500">{parsed.experience.length}</span></h2>
        {parsed.experience.length === 0 && <p className="mt-3 text-sm text-zinc-500">No experience was found in your resume.</p>}
        <ul className="mt-2 divide-y divide-zinc-100">
          {parsed.experience.map((item, index) => (
            <li key={index} className="space-y-1 py-4">
              <div className="flex flex-wrap items-baseline gap-x-1">
                <input value={item.title} onChange={(e) => editItem('experience', index, 'title', e.target.value)} placeholder="Title" aria-label="Job title" className={`${field} w-auto font-medium text-zinc-900 field-sizing-content`} />
                <span className="text-zinc-400">at</span>
                <input value={item.org} onChange={(e) => editItem('experience', index, 'org', e.target.value)} placeholder="Organisation" aria-label="Organisation" className={`${field} w-auto text-zinc-700 field-sizing-content`} />
              </div>
              <input value={item.duration} onChange={(e) => editItem('experience', index, 'duration', e.target.value)} placeholder="Duration" aria-label="Duration" className={`${field} text-sm text-zinc-500`} />
              <textarea rows="2" value={item.description} onChange={(e) => editItem('experience', index, 'description', e.target.value)}
                placeholder="Description" aria-label="Description" className={`${field} resize-none text-sm leading-relaxed text-zinc-700`} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={heading}>Education <span className="font-sans text-sm font-normal text-zinc-500">{parsed.education.length}</span></h2>
        {parsed.education.length === 0 && <p className="mt-3 text-sm text-zinc-500">No education was found in your resume.</p>}
        <ul className="mt-2 divide-y divide-zinc-100">
          {parsed.education.map((item, index) => (
            <li key={index} className="space-y-1 py-4">
              <input value={item.degree} onChange={(e) => editItem('education', index, 'degree', e.target.value)} placeholder="Degree" aria-label="Degree" className={`${field} font-medium text-zinc-900`} />
              <div className="flex flex-wrap gap-x-3 text-sm">
                <input value={item.institution} onChange={(e) => editItem('education', index, 'institution', e.target.value)} placeholder="Institution" aria-label="Institution" className={`${field} w-auto text-zinc-700 field-sizing-content`} />
                <input value={item.period} onChange={(e) => editItem('education', index, 'period', e.target.value)} placeholder="Period" aria-label="Period" className={`${field} w-auto text-zinc-500 field-sizing-content`} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={heading}>Summary</h2>
        <textarea rows="3" value={parsed.summary} onChange={(e) => onChange({ ...parsed, summary: e.target.value })} aria-label="Summary"
          className="mt-3 w-full rounded-md border border-zinc-300 p-3 text-sm leading-relaxed text-zinc-700 focus:border-accent-500 focus:outline-none" />
      </section>
    </div>
  );
}

export default ResumeEditor;
