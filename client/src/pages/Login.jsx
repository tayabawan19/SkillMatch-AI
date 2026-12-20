import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, saveLogin } from '../api.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inputClass = 'mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-accent-500 focus:outline-none';

// Page: login form with controlled inputs and client-side checks (Lab 7/13).
function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Runs when the form is submitted.
  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setError('');
    if (!EMAIL_REGEX.test(email.trim())) return setError('Please enter a valid email address.');
    if (!password) return setError('Please enter your password.');

    setBusy(true);
    try {
      const json = await apiFetch('/auth/login', { method: 'POST', body: { email, password } });
      saveLogin(json.data.token, json.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6 py-12">
      <p className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-600 font-display text-sm font-bold text-white">S</span>
        <span className="font-display text-lg font-semibold text-zinc-900">SkillMatch AI</span>
      </p>
      <h1 className="mt-10 text-3xl font-semibold tracking-tight text-zinc-900">Log in</h1>
      <p className="mt-2 text-zinc-600">See how ready you are for the job you want.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        <div>
          <label htmlFor="email" className="text-sm font-medium text-zinc-900">Email</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-medium text-zinc-900">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button type="submit" disabled={busy}
          className="w-full rounded-md bg-accent-600 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700 disabled:opacity-50">
          {busy ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="mt-8 text-sm text-zinc-600">
        No account yet? <Link to="/register" className="font-medium text-accent-600 hover:text-accent-700">Create one</Link>
      </p>
    </main>
  );
}

export default Login;
