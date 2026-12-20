import Icon from './Icon.jsx';

const STEPS = [
  { label: 'Upload Resume', note: 'Parse & confirm' },
  { label: 'Target Job', note: 'Paste job description' },
  { label: 'Match Results', note: 'Gap analysis' },
  { label: 'Action Plan', note: 'Recommendations' },
];

// Component: the 4-step progress card at the top of the analysis flow (Lab 13 props).
// Usage: <StepIndicator current={2} />  Steps before "current" show a green tick.
function StepIndicator({ current }) {
  return (
    <ol className="mb-8 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
      {STEPS.map((step, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        let circle = 'bg-slate-100 text-slate-400';
        if (done) circle = 'bg-emerald-100 text-emerald-700';
        if (active) circle = 'bg-indigo-600 text-white ring-4 ring-indigo-100';
        return (
          <li key={step.label} className="flex items-center gap-3">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${circle}`}>
              {done ? <Icon name="check" className="h-4 w-4" /> : number}
            </span>
            <div>
              <p className={`text-xs font-semibold uppercase tracking-wider ${done ? 'text-emerald-700' : active ? 'text-indigo-600' : 'text-slate-400'}`}>
                Step {number}{done ? ' • Complete' : active ? ' • Active' : ''}
              </p>
              <p className={`text-sm ${active || done ? 'font-medium text-slate-800' : 'text-slate-400'}`}>{step.label}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default StepIndicator;
