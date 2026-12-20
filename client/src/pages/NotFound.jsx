import { Link } from 'react-router-dom';

// Page: shown when no route matches the URL.
function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <h1 className="text-4xl font-bold text-indigo-700">404</h1>
      <p className="mt-2 text-slate-500">This page does not exist.</p>
      <Link to="/dashboard" className="mt-4 text-indigo-600 underline">Go to the dashboard</Link>
    </main>
  );
}

export default NotFound;
