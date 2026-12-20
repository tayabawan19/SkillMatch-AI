import { useEffect, useState } from 'react';
import Status from '../components/Status.jsx';

// Page: calls GET /api/health and shows whether the API and database work (Lab 7 fetch + Lab 14).
function HealthCheck() {
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [health, setHealth] = useState(null);

  // useEffect with [] runs once, after the page first appears.
  useEffect(() => {
    async function loadHealth() {
      try {
        const res = await fetch('/api/health');
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Request failed');
        setHealth(json.data);
        setStatus('ready');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    }
    loadHealth();
  }, []);

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">SkillMatch AI</h1>
      <p className="mt-2 text-zinc-600">Job-Readiness Gap Analyzer</p>
      <section className="mt-8 border-t border-zinc-200 pt-6">
        <h2 className="text-lg font-semibold text-zinc-900">API health</h2>
        <Status status={status} error={error} />
        {status === 'ready' && <p className="mt-2 text-green-700">Database: {health.db}</p>}
      </section>
    </main>
  );
}

export default HealthCheck;
