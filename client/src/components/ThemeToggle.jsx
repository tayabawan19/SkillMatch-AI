import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// Component: a button that switches between light and dark mode (Lab 13 useState + Lab 9 DOM classList).
// Dark mode = class "dark" on <html>; index.css swaps all colours when that class is there.
// The choice is saved in localStorage, and index.html applies it before the page is drawn.
function ThemeToggle() {
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));

  // Flips the theme, updates <html> and remembers the choice for the next visit.
  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setDark(next);
  }

  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}
      className="rounded-md p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900">
      {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}

export default ThemeToggle;
