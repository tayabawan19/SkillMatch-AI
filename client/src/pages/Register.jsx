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
    <main className="flex min-h-screen items-center justify-center p-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-indigo-700">Create your account</h1>
        <p className="mt-1 text-slate-500">Find out how ready you are for your target job.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {fields.map((field) => (
            <div key={field.name}>
              <label htmlFor={field.name} className="block text-sm font-medium">{field.label}</label>
              <input id={field.name} name={field.name} type={field.type} value={form[field.name]} onChange={handleChange}
                required={field.name !== 'university'}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none" />
            </div>
          ))}
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
          <button type="submit" disabled={busy}
            className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {busy ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered? <Link to="/login" className="font-medium text-indigo-600 hover:underline">Log in</Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
