import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { apiFetch, getUser, logout } from '../api.js';
import Icon from './Icon.jsx';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/resume', label: 'Upload Resume', icon: 'upload' },
  { to: '/job', label: 'Job Description', icon: 'file' },
  { to: '/results', label: 'Match Results', icon: 'sparkles' },
  { to: '/recommendations', label: 'Recommendations', icon: 'badge' },
  { to: '/history', label: 'Report History', icon: 'history' },
];

// Helper: the first letters of the user's name, shown in the round avatar.
export function initials(name) {
  return (name || '?').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

// Component: the white left navigation bar with the target-role card and the user card (Lab 2 semantic tags).
function Sidebar() {
  const navigate = useNavigate();
  const user = getUser();
  const [latest, setLatest] = useState(null);

  // Load the newest analysis once, to show its job in the "Target role" card (Lab 14 useEffect).
  useEffect(() => {
    async function load() {
      try {
        const json = await apiFetch('/analyses?limit=1');
        setLatest(json.data[0] || null);
      } catch {
        setLatest(null); // the card is optional, so an error just hides it
      }
    }
    load();
  }, []);

  // Log out: clear the token and go to the login page.
  function handleLogout() {
    logout();
    navigate('/login');
  }

  // Match Results points at the newest analysis (or the job page if there is none yet).
  // In that fallback case it is never shown as active, so two links are not highlighted at once.
  function linkTarget(link) {
    if (link.to !== '/results') return link.to;
    return latest ? `/analyses/${latest._id}` : '/job';
  }

  return (
    <aside className="border-b border-slate-200 bg-white md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col md:border-b-0 md:border-r">
      <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">S</span>
        <div>
          <p className="font-semibold leading-tight">SkillMatch AI</p>
          <p className="text-xs tracking-wide text-slate-500">AI Career Readiness</p>
        </div>
      </header>

      <nav className="flex gap-1 overflow-x-auto px-3 py-3 md:flex-col md:overflow-visible md:py-5">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={linkTarget(link)} end
            className={({ isActive }) =>
              `flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium ${
                isActive && !(link.to === '/results' && !latest) ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
            <Icon name={link.icon} className="h-5 w-5" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      {latest && (
        <div className="mx-3 hidden rounded-xl border border-slate-200 bg-slate-50 p-3 md:block">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Target role</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">{latest.score}%</span>
          </div>
          <p className="mt-1 truncate text-sm font-medium">{latest.jobTitle}</p>
          {latest.company && (
            <p className="flex items-center gap-1 truncate text-xs text-slate-500">
              <Icon name="building" className="h-3.5 w-3.5" /> {latest.company}
            </p>
          )}
        </div>
      )}

      <footer className="mt-auto hidden items-center gap-3 border-t border-slate-100 px-4 py-4 md:flex">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
          {initials(user && user.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user ? user.name : ''}</p>
          <p className="truncate text-xs text-slate-500">{user ? user.email : ''}</p>
        </div>
        <button onClick={handleLogout} title="Log out" aria-label="Log out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600">
          <Icon name="logout" />
        </button>
      </footer>
      <button onClick={handleLogout} className="mx-3 mb-3 rounded-lg border border-slate-200 px-3 py-1.5 text-sm md:hidden">Log out</button>
    </aside>
  );
}

export default Sidebar;
