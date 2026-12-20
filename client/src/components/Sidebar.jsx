import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileUp, FileText, ListChecks, GraduationCap, History, LogOut } from 'lucide-react';
import { apiFetch, getUser, logout } from '../api.js';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/resume', label: 'Resume', Icon: FileUp },
  { to: '/job', label: 'Target job', Icon: FileText },
  { to: '/results', label: 'Match results', Icon: ListChecks },
  { to: '/recommendations', label: 'Recommendations', Icon: GraduationCap },
  { to: '/history', label: 'Report history', Icon: History },
];

// Helper: the first letters of the user's name, shown in the round avatar.
function initials(name) {
  return (name || '?').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

// Component: the left navigation bar with the latest target role and the user (Lab 2 semantic tags).
function Sidebar() {
  const navigate = useNavigate();
  const user = getUser();
  const [latest, setLatest] = useState(null);

  // Load the newest analysis once, to show its job under the menu (Lab 14 useEffect).
  useEffect(() => {
    async function load() {
      try {
        const json = await apiFetch('/analyses?limit=1');
        setLatest(json.data[0] || null);
      } catch {
        setLatest(null); // this block is optional, so an error just hides it
      }
    }
    load();
  }, []);

  // Log out: clear the token and go to the login page.
  function handleLogout() {
    logout();
    navigate('/login');
  }

  // Match results points at the newest analysis (or the job page if there is none yet).
  // In that fallback case it is never shown as active, so two links are not highlighted at once.
  function linkTarget(link) {
    if (link.to !== '/results') return link.to;
    return latest ? `/analyses/${latest._id}` : '/job';
  }

  return (
    <aside className="border-b border-zinc-200 bg-zinc-50 md:fixed md:inset-y-0 md:flex md:w-60 md:flex-col md:border-b-0 md:border-r">
      <p className="flex items-center gap-2.5 px-5 pb-2 pt-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-600 font-display text-sm font-bold text-white">S</span>
        <span className="font-display text-lg font-semibold text-zinc-900">SkillMatch AI</span>
      </p>

      <nav className="flex gap-1 overflow-x-auto px-3 py-3 md:flex-col md:overflow-visible md:py-6">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={linkTarget({ to })} end
            className={({ isActive }) =>
              `flex items-center gap-3 whitespace-nowrap rounded-md px-2.5 py-2 text-sm transition-colors ${
                isActive && !(to === '/results' && !latest) ? 'bg-white font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      {latest && (
        <div className="hidden px-5 md:block">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Latest target</p>
          <p className="mt-1.5 truncate text-sm font-medium text-zinc-900">{latest.jobTitle}</p>
          <p className="truncate text-xs text-zinc-500">{latest.company ? `${latest.company} · ` : ''}score {latest.score}</p>
        </div>
      )}

      <footer className="mt-auto hidden items-center gap-3 border-t border-zinc-200 px-4 py-4 md:flex">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-700">
          {initials(user && user.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-900">{user ? user.name : ''}</p>
          <p className="truncate text-xs text-zinc-500">{user ? user.email : ''}</p>
        </div>
        <button onClick={handleLogout} title="Log out" aria-label="Log out" className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-900">
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </footer>
      <button onClick={handleLogout} className="mx-3 mb-3 rounded-md px-2.5 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 md:hidden">Log out</button>
    </aside>
  );
}

export default Sidebar;
