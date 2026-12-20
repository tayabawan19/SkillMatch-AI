import { NavLink, useNavigate } from 'react-router-dom';
import { getUser, logout } from '../api.js';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/resume', label: 'Upload Resume' },
  { to: '/job', label: 'Target Job' },
  { to: '/recommendations', label: 'Recommendations' },
  { to: '/history', label: 'Report History' },
];

// Component: the left navigation bar (on mobile it becomes a top bar). Uses semantic <aside> and <nav> (Lab 2).
function Sidebar() {
  const navigate = useNavigate();
  const user = getUser();

  // Log out: clear the token and go to the login page.
  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <aside className="bg-indigo-700 text-indigo-50 md:fixed md:inset-y-0 md:w-60 md:flex md:flex-col">
      <header className="flex items-center gap-2 px-5 py-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white font-bold text-indigo-700">S</span>
        <span className="text-lg font-bold">SkillMatch AI</span>
      </header>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-white text-indigo-700' : 'hover:bg-indigo-600'}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <footer className="hidden border-t border-indigo-600 px-5 py-4 text-sm md:block">
        <p className="font-semibold">{user ? user.name : ''}</p>
        <p className="truncate text-indigo-200">{user ? user.email : ''}</p>
        <button onClick={handleLogout} className="mt-3 rounded-lg bg-indigo-600 px-3 py-1.5 hover:bg-indigo-500">
          Log out
        </button>
      </footer>
      <button onClick={handleLogout} className="mx-3 mb-3 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm md:hidden">
        Log out
      </button>
    </aside>
  );
}

export default Sidebar;
