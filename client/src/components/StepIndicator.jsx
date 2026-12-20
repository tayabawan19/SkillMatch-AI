import { Check } from 'lucide-react';

const STEPS = ['Resume', 'Target job', 'Match results', 'Recommendations'];

// Component: the 4 steps of the analysis flow as one quiet line of text (Lab 13 props).
// Usage: <StepIndicator current={2} />  Steps before "current" show a tick.
function StepIndicator({ current }) {
  return (
    <ol className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm" aria-label="Analysis steps">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        let circle = 'border border-zinc-300 text-zinc-400';
        if (done) circle = 'bg-zinc-200 text-zinc-700';
        if (active) circle = 'bg-accent-600 text-white';
        return (
          <li key={label} className="flex items-center gap-3" aria-current={active ? 'step' : undefined}>
            <span className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium ${circle}`}>
                {done ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /> : number}
              </span>
              <span className={active ? 'font-medium text-zinc-900' : 'text-zinc-500'}>{label}</span>
            </span>
            {number < STEPS.length && <span className="h-px w-6 bg-zinc-300" aria-hidden="true"></span>}
          </li>
        );
      })}
    </ol>
  );
}

export default StepIndicator;
