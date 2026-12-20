import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api.js';
import StepIndicator from '../components/StepIndicator.jsx';
import ResumeEditor from '../components/ResumeEditor.jsx';
import Status from '../components/Status.jsx';

const MAX_SIZE = 4 * 1024 * 1024; // 4 MB, same limit as the server

// Page: upload a resume (PDF/.txt) or paste text, then check and confirm what the AI read (Module 1/2).
function UploadResume() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('file'); // 'file' or 'paste'
  const [file, setFile] = useState(null);
  const [pasted, setPasted] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | error | ready
  const [error, setError] = useState('');
  const [resume, setResume] = useState(null);
  const [saving, setSaving] = useState(false);

  // Checks the chosen file's type and size in the browser (Lab 7 style validation).
  function handleFileChange(event) {
    const chosen = event.target.files[0];
    setError('');
    setFile(null);
    if (!chosen) return;
    const name = chosen.name.toLowerCase();
    if (!name.endsWith('.pdf') && !name.endsWith('.txt')) return setError('Please choose a PDF or .txt file.');
    if (chosen.size > MAX_SIZE) return setError('This file is larger than 4 MB.');
    setFile(chosen);
  }

  // Sends the file (as FormData) or the pasted text to the server for parsing.
  async function handleUpload(event) {
    event.preventDefault();
    if (mode === 'file' && !file) return setError('Please choose a file first.');
    if (mode === 'paste' && pasted.trim().length < 200) return setError('Please paste at least 200 characters.');

    setStatus('loading');
    setError('');
    try {
      let body;
      if (mode === 'file') {
        body = new FormData();
        body.append('resume', file);
      } else {
        body = { text: pasted };
      }
      const json = await apiFetch('/resumes', { method: 'POST', body });
      setResume(json.data);
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }

  // Saves the student's edits and moves on to the Target Job step.
  async function handleConfirm() {
    setSaving(true);
    setError('');
    try {
      await apiFetch(`/resumes/${resume._id}`, { method: 'PUT', body: { parsed: resume.parsed } });
      navigate('/job');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const tabClass = (name) =>
    `rounded-lg px-4 py-2 text-sm font-medium ${mode === name ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`;

  return (
    <>
      <StepIndicator current={1} />
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Upload your resume</h1>
        <p className="text-slate-500">Text-based PDF or .txt, up to 4 MB. Scanned images are not supported.</p>
      </header>

      {!resume && (
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex gap-2">
            <button type="button" className={tabClass('file')} onClick={() => setMode('file')}>Upload file</button>
            <button type="button" className={tabClass('paste')} onClick={() => setMode('paste')}>Paste text</button>
          </div>
          <form onSubmit={handleUpload} className="space-y-4">
            {mode === 'file' ? (
              <label className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-indigo-400">
                <span className="block font-medium">{file ? file.name : 'Click to choose a PDF or .txt file'}</span>
                <span className="text-sm text-slate-500">{file ? `${(file.size / 1024).toFixed(0)} KB` : 'Max 4 MB'}</span>
                <input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={handleFileChange} className="sr-only" />
              </label>
            ) : (
              <div>
                <textarea rows="10" value={pasted} onChange={(e) => setPasted(e.target.value)} maxLength="15000"
                  placeholder="Paste the full text of your resume here"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none" />
                <p className="text-right text-xs text-slate-500">{pasted.length} / 15000</p>
              </div>
            )}
            {error && status !== 'error' && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <Status status={status} error={error} loadingText="Reading your resume with AI (this can take 10-20 seconds)..." />
            <button disabled={status === 'loading'}
              className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              Upload &amp; Parse
            </button>
          </form>
        </section>
      )}

      {resume && (
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-1 text-lg font-semibold">Check what we found in {resume.fileName}</h2>
          <p className="mb-4 text-sm text-slate-500">Remove anything wrong and add anything missing. Only confirmed data is used.</p>
          <ResumeEditor parsed={resume.parsed} onChange={(parsed) => setResume({ ...resume, parsed })} />
          {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
          <footer className="mt-6 flex flex-wrap gap-3">
            <button onClick={handleConfirm} disabled={saving}
              className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Saving...' : 'Confirm & Continue'}
            </button>
            <button onClick={() => { setResume(null); setStatus('idle'); setFile(null); }}
              className="rounded-lg border border-slate-300 px-6 py-2.5 hover:bg-slate-50">
              Upload a different resume
            </button>
          </footer>
        </section>
      )}
    </>
  );
}

export default UploadResume;
