import { Link } from 'react-router-dom';

// Page: shown when no route matches the URL.
function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <p className="text-sm font-medium text-zinc-500">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900">This page does not exist</h1>
      <p className="mt-2 text-zinc-600">The link may be old, or the address may have a typo.</p>
      <Link to="/dashboard" className="mt-6 text-sm font-medium text-accent-600 hover:text-accent-700">Go to the dashboard</Link>
    </main>
  );
}

export default NotFound;
