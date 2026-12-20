import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

// Component: the dashboard's empty state, shown before the student has run any analysis (Lab 13 props).
function DashboardWelcome({ firstName }) {
  return (
    <section className="max-w-xl animate-rise">
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Welcome, {firstName}</h1>
      <p className="mt-3 text-zinc-600">You have not run an analysis yet. It takes three steps:</p>
      <ol className="mt-4 list-inside list-decimal space-y-1 text-zinc-700">
        <li>Upload your resume and check what we read from it.</li>
        <li>Paste a job description, or pick a sample.</li>
        <li>See your score, your gaps and a course for each gap.</li>
      </ol>
      <Link to="/resume" className="mt-8 inline-flex items-center gap-2 rounded-md bg-accent-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700">
        Upload your resume <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

export default DashboardWelcome;
