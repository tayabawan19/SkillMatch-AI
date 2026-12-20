// Colours for each status: green = matched, amber = partial, red = missing.
const STYLES = {
  matched: 'border-green-200 bg-green-50',
  partial: 'border-amber-200 bg-amber-50',
  missing: 'border-red-200 bg-red-50',
};
const BADGES = { High: 'bg-red-600 text-white', Medium: 'bg-amber-500 text-white', Low: 'bg-slate-400 text-white' };

// Component: one skill result card with its evidence and the AI's explanation (Lab 13 props).
function SkillCard({ skill }) {
  return (
    <article className={`rounded-lg border p-3 ${STYLES[skill.status]}`}>
      <header className="flex flex-wrap items-center gap-2">
        <h4 className="font-semibold">{skill.name}</h4>
        <span className="rounded bg-white/70 px-1.5 py-0.5 text-xs text-slate-600">{skill.kind}</span>
        {skill.priority && <span className={`rounded px-1.5 py-0.5 text-xs ${BADGES[skill.priority]}`}>{skill.priority}</span>}
      </header>
      {skill.evidence && <p className="mt-1 text-sm italic text-slate-700">“{skill.evidence}”</p>}
      {skill.explanation && <p className="mt-1 text-sm text-slate-600">{skill.explanation}</p>}
    </article>
  );
}

export default SkillCard;
