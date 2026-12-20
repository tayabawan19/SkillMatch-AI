import { useState } from 'react';
import Icon from './Icon.jsx';

const heading = 'text-sm font-semibold uppercase tracking-wider text-slate-700';
const field = 'w-full rounded-md bg-transparent px-1 py-0.5 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200';

// Component: lets the student check and edit what the AI read from their resume (Lab 13 props + state).
// "parsed" is the data, "onChange" is called with the new data after every edit.
// The inputs look like plain text until clicked, like the mockup's preview cards.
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
    <div className="space-y-8">
      <section>
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h3 className={heading}>
            Extracted competencies <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs normal-case tracking-normal text-slate-600">{parsed.skills.length} skills identified</span>
          </h3>
          <form onSubmit={addSkill} className="flex items-center gap-1">
            <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Add a skill" maxLength="60"
              aria-label="New skill" className="w-36 rounded-md border border-slate-200 px-2 py-1 text-sm focus:border-indigo-400 focus:outline-none" />
            <button className="flex items-center gap-1 text-sm font-medium text-indigo-700 hover:underline"><Icon name="plus" className="h-4 w-4" /> Add Skill</button>
          </form>
        </header>
        <ul className="mt-3 flex flex-wrap gap-2">
          {parsed.skills.map((skill, index) => (
            <li key={skill.name} title={skill.evidence} className="flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-sm font-medium">
              {skill.name}
              <button type="button" onClick={() => removeSkill(index)} aria-label={`Remove ${skill.name}`} className="text-slate-400 hover:text-red-600">
                <Icon name="x" className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <header className="flex justify-between"><h3 className={heading}>Experience &amp; internships</h3><span className="text-sm text-slate-500">{parsed.experience.length} positions parsed</span></header>
        {parsed.experience.length === 0 && <p className="mt-2 text-sm text-slate-500">No experience found.</p>}
        {parsed.experience.map((item, index) => (
          <article key={index} className="mt-3 flex gap-3 rounded-xl bg-slate-100 p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600"><Icon name="briefcase" className="h-4 w-4" /></span>
            <div className="flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1 text-lg">
                <input value={item.title} onChange={(e) => editItem('experience', index, 'title', e.target.value)} placeholder="Title" aria-label="Job title" className={`${field} font-medium field-sizing-content md:w-auto`} />
                <span className="text-slate-500">@</span>
                <input value={item.org} onChange={(e) => editItem('experience', index, 'org', e.target.value)} placeholder="Organisation" aria-label="Organisation" className={`${field} text-indigo-700 field-sizing-content md:w-auto`} />
              </div>
              <input value={item.duration} onChange={(e) => editItem('experience', index, 'duration', e.target.value)} placeholder="Duration" aria-label="Duration" className={`${field} text-sm text-slate-600`} />
              <textarea rows="2" value={item.description} onChange={(e) => editItem('experience', index, 'description', e.target.value)}
                placeholder="Description" aria-label="Description" className={`${field} text-sm`} />
            </div>
          </article>
        ))}
      </section>

      <section>
        <header className="flex justify-between"><h3 className={heading}>Academic education</h3><span className="text-sm text-slate-500">{parsed.education.length} degrees detected</span></header>
        {parsed.education.length === 0 && <p className="mt-2 text-sm text-slate-500">No education found.</p>}
        {parsed.education.map((item, index) => (
          <article key={index} className="mt-3 flex gap-3 rounded-xl bg-slate-100 p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600"><Icon name="school" className="h-4 w-4" /></span>
            <div className="flex-1 space-y-1">
              <input value={item.degree} onChange={(e) => editItem('education', index, 'degree', e.target.value)} placeholder="Degree" aria-label="Degree" className={`${field} text-lg font-medium`} />
              <div className="flex flex-wrap gap-1 text-sm">
                <input value={item.institution} onChange={(e) => editItem('education', index, 'institution', e.target.value)} placeholder="Institution" aria-label="Institution" className={`${field} text-indigo-700 field-sizing-content md:w-auto`} />
                <input value={item.period} onChange={(e) => editItem('education', index, 'period', e.target.value)} placeholder="Period" aria-label="Period" className={`${field} text-slate-600 md:w-auto md:flex-1`} />
              </div>
            </div>
          </article>
        ))}
      </section>

      <section>
        <h3 className={heading}>Summary</h3>
        <textarea rows="3" value={parsed.summary} onChange={(e) => onChange({ ...parsed, summary: e.target.value })}
          aria-label="Summary" className="mt-2 w-full rounded-xl bg-slate-100 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200" />
      </section>
    </div>
  );
}

export default ResumeEditor;
