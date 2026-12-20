import Icon from './Icon.jsx';

// Look of each status: green tick = matched, amber bolt = partial, red cross = missing.
const STYLES = {
  matched: { box: 'bg-emerald-50', icon: 'check', iconColor: 'text-emerald-700' },
  partial: { box: 'bg-amber-50/60 border border-amber-100', icon: 'zap', iconColor: 'text-amber-600' },
  missing: { box: 'bg-white border border-slate-100', icon: 'x', iconColor: 'text-red-600' },
};
const BADGES = { High: 'bg-red-50 text-red-700', Medium: 'bg-amber-50 text-amber-800', Low: 'bg-slate-100 text-slate-600' };

// Component: one skill result row in the Match Results columns, with evidence and the AI's explanation (Lab 13 props).
function SkillCard({ skill }) {
  const style = STYLES[skill.status];
  return (
    <article className={`flex gap-3 rounded-lg p-3 ${style.box}`}>
      <Icon name={style.icon} className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <h4 className="font-medium">{skill.name}</h4>
          {skill.priority && <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${BADGES[skill.priority]}`}>{skill.priority}</span>}
        </header>
        <p className="text-xs uppercase tracking-wide text-slate-400">{skill.kind} skill</p>
        {skill.evidence && <p className="mt-1 text-sm text-slate-600">“{skill.evidence}”</p>}
        {skill.explanation && <p className="mt-1 text-sm text-slate-600">{skill.explanation}</p>}
      </div>
    </article>
  );
}

export default SkillCard;
