import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import ThemeToggle from './ThemeToggle.jsx';

// Helper: the page name shown on the left of the top bar, worked out from the URL path.
function pageName(path) {
  if (path.startsWith('/resume')) return 'Resume';
  if (path.startsWith('/job')) return 'Target job';
  if (path.includes('recommendations')) return 'Recommendations';
  if (path.startsWith('/analyses')) return 'Match results';
  if (path.startsWith('/history')) return 'Report history';
  return 'Dashboard';
}

// Component: the thin bar across the top of every logged-in page: page name, theme switch and "New analysis" button.
function TopBar() {
  const location = useLocation(); // the current URL, so the page name updates on every page

  return (
    <header className="flex items-center justify-between gap-4 border-b border-zinc-200 px-4 py-3 md:px-10">
      <p className="text-sm text-zinc-500">{pageName(location.pathname)}</p>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link to="/job" className="btn-glow btn-glow-sm">
          <Plus className="h-4 w-4" aria-hidden="true" /> New analysis
        </Link>
      </div>
    </header>
  );
}

export default TopBar;
