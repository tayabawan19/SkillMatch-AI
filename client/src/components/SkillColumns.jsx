import SkillCard from './SkillCard.jsx';

// Columns in the order a student should read them: gaps first. dot = the status colour.
export const COLUMNS = [
  { status: 'missing', title: 'Missing', note: 'Not found in your resume', dot: 'bg-red-600', empty: 'Nothing missing.' },
  { status: 'partial', title: 'Partially met', note: 'Found, but not at the level asked', dot: 'bg-amber-500', empty: 'No partial matches.' },
  { status: 'matched', title: 'Matched', note: 'Clear evidence in your resume', dot: 'bg-green-600', empty: 'No matches yet.' },
];
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

// Helper: the skills with one status, sorted High → Low priority.
export function skillsWithStatus(skills, status) {
  return skills.filter((skill) => skill.status === status)
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3));
}

// Component: the Missing / Partially met / Matched columns on the Results page (Lab 5 grid + Lab 13 map with key).
function SkillColumns({ skills }) {
  return (
    <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-3">
      {COLUMNS.map((col) => {
        const list = skillsWithStatus(skills, col.status);
        return (
          <section key={col.status} aria-labelledby={`col-${col.status}`}>
            <h2 id={`col-${col.status}`} className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
              <span className={`h-2 w-2 rounded-full ${col.dot}`}></span>{col.title}
              <span className="font-sans text-sm font-normal text-zinc-500">{list.length}</span>
            </h2>
            <p className="mt-1 text-sm text-zinc-500">{col.note}</p>
            <ul className="mt-2 divide-y divide-zinc-100">
              {list.map((skill) => <SkillCard key={skill.name} skill={skill} />)}
            </ul>
            {list.length === 0 && <p className="py-4 text-sm text-zinc-400">{col.empty}</p>}
          </section>
        );
      })}
    </div>
  );
}

export default SkillColumns;
