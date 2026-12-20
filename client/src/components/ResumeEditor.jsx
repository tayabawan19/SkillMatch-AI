import { useState } from 'react';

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
  function editItem(listName, index, field, value) {
    const list = parsed[listName].map((item, i) => (i === index ? { ...item, [field]: value } : item));
    onChange({ ...parsed, [listName]: list });
  }

  const inputClass = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none';

  return (
    <div className="space-y-6">
      <section>
        <h3 className="font-semibold">Summary</h3>
        <textarea rows="3" value={parsed.summary} onChange={(e) => onChange({ ...parsed, summary: e.target.value })}
          className={`mt-2 ${inputClass}`} />
      </section>

      <section>
        <h3 className="font-semibold">Skills ({parsed.skills.length})</h3>
        <ul className="mt-2 flex flex-wrap gap-2">
          {parsed.skills.map((skill, index) => (
            <li key={skill.name} title={skill.evidence}
              className="flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700">
              {skill.name}
              <button type="button" onClick={() => removeSkill(index)} aria-label={`Remove ${skill.name}`}
                className="ml-1 text-indigo-400 hover:text-red-600">×</button>
            </li>
          ))}
        </ul>
        <form onSubmit={addSkill} className="mt-3 flex gap-2">
          <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Add a skill"
            maxLength="60" className={inputClass} />
          <button className="rounded-lg bg-slate-800 px-4 text-sm text-white hover:bg-slate-700">Add</button>
        </form>
      </section>

      <section>
        <h3 className="font-semibold">Experience</h3>
        {parsed.experience.length === 0 && <p className="mt-2 text-sm text-slate-500">No experience found.</p>}
        {parsed.experience.map((item, index) => (
          <div key={index} className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-slate-200 p-3 md:grid-cols-3">
            <input value={item.title} onChange={(e) => editItem('experience', index, 'title', e.target.value)} placeholder="Title" className={inputClass} />
            <input value={item.org} onChange={(e) => editItem('experience', index, 'org', e.target.value)} placeholder="Organisation" className={inputClass} />
            <input value={item.duration} onChange={(e) => editItem('experience', index, 'duration', e.target.value)} placeholder="Duration" className={inputClass} />
            <textarea rows="2" value={item.description} onChange={(e) => editItem('experience', index, 'description', e.target.value)}
              placeholder="Description" className={`md:col-span-3 ${inputClass}`} />
          </div>
        ))}
      </section>

      <section>
        <h3 className="font-semibold">Education</h3>
        {parsed.education.length === 0 && <p className="mt-2 text-sm text-slate-500">No education found.</p>}
        {parsed.education.map((item, index) => (
          <div key={index} className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-3">
            <input value={item.degree} onChange={(e) => editItem('education', index, 'degree', e.target.value)} placeholder="Degree" className={inputClass} />
            <input value={item.institution} onChange={(e) => editItem('education', index, 'institution', e.target.value)} placeholder="Institution" className={inputClass} />
            <input value={item.period} onChange={(e) => editItem('education', index, 'period', e.target.value)} placeholder="Period" className={inputClass} />
          </div>
        ))}
      </section>
    </div>
  );
}

export default ResumeEditor;
