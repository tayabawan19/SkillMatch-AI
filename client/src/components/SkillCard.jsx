import { Check, Minus, X } from 'lucide-react';

// The status icon and its colour: green = matched, amber = partial, red = missing.
const ICONS = {
  matched: { Icon: Check, color: 'text-green-600' },
  partial: { Icon: Minus, color: 'text-amber-500' },
  missing: { Icon: X, color: 'text-red-600' },
};

// Component: one skill result as a list row: name, kind/priority, the resume evidence and the AI's note (Lab 13 props).
function SkillCard({ skill }) {
  const { Icon, color } = ICONS[skill.status];
  return (
    <li className="flex gap-3 py-4">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} strokeWidth={2.5} aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-medium text-zinc-900">{skill.name}</p>
        <p className="mt-0.5 text-xs text-zinc-500">
          <span className="capitalize">{skill.kind}</span>
          {skill.priority && <> · {skill.priority} priority</>}
        </p>
        {skill.evidence && (
          <p className="mt-2 border-l-2 border-zinc-200 pl-3 text-sm text-zinc-700">“{skill.evidence}”</p>
        )}
        {skill.explanation && <p className="mt-2 text-sm leading-relaxed text-zinc-600">{skill.explanation}</p>}
      </div>
    </li>
  );
}

export default SkillCard;
