import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';

// Helper: the page name shown on the left of the top bar, worked out from the URL path.
function pageName(path) {
  if (path.startsWith('/resume')) return 'Resume';
  if (path.startsWith('/job')) return 'Target job';
  if (path.includes('recommendations')) return 'Recommendations';
  if (path.startsWith('/analyses')) return 'Match results';
  if (path.startsWith('/history')) return 'Report history';
  return 'Dashboard';
}

// Component: the thin bar across the top of every logged-in page: page name and "New analysis" button.
function TopBar() {
  const location = useLocation(); // the current URL, so the page name updates on every page

  return (
    <header className="flex items-center justify-between gap-4 border-b border-zinc-200 px-4 py-3 md:px-10">
      <p className="text-sm text-zinc-500">{pageName(location.pathname)}</p>
      <Link to="/job" className="inline-flex items-center gap-1.5 rounded-md bg-accent-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-700">
        <Plus className="h-4 w-4" aria-hidden="true" /> New analysis
      </Link>
    </header>
  );
}

export default TopBar;
