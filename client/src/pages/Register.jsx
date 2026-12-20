import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, saveLogin } from '../api.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Page: registration form with controlled inputs and client-side checks (Lab 7/13).
function Register() {
  const navigate = useNavigate();
  // One state object for all fields; each input updates its own key.
  const [form, setForm] = useState({ name: '', email: '', university: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Updates one field of the form object when the user types.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Checks the form in the browser before sending it (the server checks again).
  function validate() {
    if (form.name.trim().length < 2) return 'Name must be at least 2 characters.';
    if (!EMAIL_REGEX.test(form.email.trim())) return 'Please enter a valid email address.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (form.password !== form.confirm) return 'The two passwords do not match.';
    return '';
  }

  // Runs when the form is submitted.
  async function handleSubmit(event) {
    event.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    setBusy(true);
    try {
      const { name, email, university, password } = form;
      const json = await apiFetch('/auth/register', { method: 'POST', body: { name, email, university, password } });
      saveLogin(json.data.token, json.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const fields = [
    { name: 'name', label: 'Full name', type: 'text' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'university', label: 'University (optional)', type: 'text' },
    { name: 'password', label: 'Password (8+ characters)', type: 'password' },
    { name: 'confirm', label: 'Confirm password', type: 'password' },
  ];

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6 py-12">
      <p className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-600 font-display text-sm font-bold text-white">S</span>
        <span className="font-display text-lg font-semibold text-zinc-900">SkillMatch AI</span>
      </p>
      <h1 className="mt-10 text-3xl font-semibold tracking-tight text-zinc-900">Create your account</h1>
      <p className="mt-2 text-zinc-600">Find out how ready you are for your target job.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        {fields.map((field) => (
          <div key={field.name}>
            <label htmlFor={field.name} className="text-sm font-medium text-zinc-900">{field.label}</label>
            <input id={field.name} name={field.name} type={field.type} value={form[field.name]} onChange={handleChange}
              required={field.name !== 'university'}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-accent-500 focus:outline-none" />
          </div>
        ))}
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button type="submit" disabled={busy}
          className="w-full rounded-md bg-accent-600 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700 disabled:opacity-50">
          {busy ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-8 text-sm text-zinc-600">
        Already registered? <Link to="/login" className="font-medium text-accent-600 hover:text-accent-700">Log in</Link>
      </p>
    </main>
  );
}

export default Register;
