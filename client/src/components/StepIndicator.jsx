const STEPS = ['Upload Resume', 'Target Job', 'Results'];

// Component: shows the 3 steps of the analysis flow and highlights the current one (Lab 13 props).
// Usage: <StepIndicator current={1} />  (steps are numbered 1, 2, 3)
function StepIndicator({ current }) {
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-2 text-sm">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        return (
          <li key={label} className="flex items-center gap-2">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full font-semibold ${
              active ? 'bg-indigo-600 text-white' : done ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
              {done ? '✓' : number}
            </span>
            <span className={active ? 'font-semibold text-indigo-700' : 'text-slate-500'}>{label}</span>
            {number < STEPS.length && <span className="mx-1 h-px w-6 bg-slate-300"></span>}
          </li>
        );
      })}
    </ol>
  );
}

export default StepIndicator;
