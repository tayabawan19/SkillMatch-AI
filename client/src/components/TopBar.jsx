import { Link, useLocation } from 'react-router-dom';
import { getUser } from '../api.js';
import { initials } from './Sidebar.jsx';
import Icon from './Icon.jsx';

// Helper: the page name shown in the breadcrumb, worked out from the URL path.
function pageName(path) {
  if (path.startsWith('/resume')) return 'Upload Resume';
  if (path.startsWith('/job')) return 'Job Description';
  if (path.includes('recommendations')) return 'Recommendations';
  if (path.startsWith('/analyses')) return 'Match Results';
  if (path.startsWith('/history')) return 'Report History';
  return 'Dashboard';
}

// Component: the bar across the top of every logged-in page: breadcrumb, "Run New Analysis" button, avatar.
function TopBar() {
  const location = useLocation(); // the current URL, so the breadcrumb updates on every page
  const user = getUser();

  return (
    <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 md:px-8">
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <Icon name="school" className="h-4 w-4" />
        Career Diagnostic
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-800">{pageName(location.pathname)}</span>
      </p>
      <div className="flex items-center gap-4">
        <Link to="/job" className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
          <Icon name="plus" className="h-4 w-4" />
          <span className="hidden sm:inline">Run New Analysis</span>
        </Link>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700" title={user ? user.name : ''}>
          {initials(user && user.name)}
        </span>
      </div>
    </header>
  );
}

export default TopBar;
