import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api.js';
import StepIndicator from '../components/StepIndicator.jsx';
import ResumeEditor from '../components/ResumeEditor.jsx';
import Status from '../components/Status.jsx';
import Icon from '../components/Icon.jsx';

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

  // Checks the chosen (or dropped) file's type and size in the browser (Lab 7 style validation).
  function chooseFile(chosen) {
    setError('');
    setFile(null);
    if (!chosen) return;
    const name = chosen.name.toLowerCase();
    if (!name.endsWith('.pdf') && !name.endsWith('.txt')) return setError('Please choose a PDF or .txt file.');
    if (chosen.size > MAX_SIZE) return setError('This file is larger than 4 MB.');
    setFile(chosen);
  }

  // Drag & drop: preventDefault stops the browser from opening the file itself (Lab 7 events).
  function handleDrop(event) {
    event.preventDefault();
    chooseFile(event.dataTransfer.files[0]);
  }

  // Sends the file (as FormData) or the pasted text to the server for parsing.
  async function handleUpload(event) {
    event.preventDefault();
    if (mode === 'file' && !file) return setError('Please choose a file first.');
    if (mode === 'paste' && pasted.trim().length < 200) return setError('Please paste at least 200 characters.');
    setStatus('loading');
    setError('');
    try {
      let body = { text: pasted };
      if (mode === 'file') {
        body = new FormData();
        body.append('resume', file);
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

  // Throws away the parsed resume on screen so the student can upload again.
  function startOver() {
    setResume(null);
    setStatus('idle');
    setFile(null);
  }

  return (
    <>
      <StepIndicator current={1} />
      <header className="mb-8 text-center">
        <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">AI resume parser</span>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Upload Your Resume</h1>
        <p className="mx-auto mt-2 max-w-xl text-slate-600">
          SkillMatch AI will read your skills, experience and education so it can compare them with the job you want.
        </p>
      </header>

      {!resume && (
        <form onSubmit={handleUpload} className="mx-auto max-w-3xl space-y-4">
          {mode === 'file' ? (
            <label onDragOver={(e) => e.preventDefault()} onDrop={handleDrop}
              className="block cursor-pointer rounded-2xl border-2 border-dashed border-indigo-300 bg-white p-10 text-center hover:border-indigo-500">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-indigo-700"><Icon name="upload" className="h-7 w-7" /></span>
              <span className="mt-4 block text-lg font-medium">
                {file ? file.name : <>Drag &amp; drop your resume PDF here, or <span className="text-indigo-700 underline">browse files</span></>}
              </span>
              <span className="mt-1 block text-sm text-slate-500">{file ? `${(file.size / 1024).toFixed(0)} KB` : 'Supports text-based PDF or TXT up to 4 MB'}</span>
              <input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={(e) => chooseFile(e.target.files[0])} className="sr-only" />
            </label>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <textarea rows="10" value={pasted} onChange={(e) => setPasted(e.target.value)} maxLength="15000"
                placeholder="Paste the full text of your resume here"
                className="w-full rounded-lg bg-slate-50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200" />
              <p className="text-right text-xs text-slate-500">{pasted.length} / 15000</p>
            </div>
          )}
          <button type="button" onClick={() => setMode(mode === 'file' ? 'paste' : 'file')} className="text-sm text-indigo-700 hover:underline">
            {mode === 'file' ? 'No PDF? Paste your resume text instead' : 'Upload a file instead'}
          </button>
          {error && status !== 'error' && <p className="text-sm text-red-600" role="alert">{error}</p>}
          <Status status={status} error={error} loadingText="Reading your resume with AI (this can take 10-20 seconds)..." />
          <div className="text-right">
            <button disabled={status === 'loading'}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60">
              Upload &amp; Parse <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {resume && (
        <div className="mx-auto max-w-4xl space-y-6">
          <section className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><Icon name="file" /></span>
            <div className="flex-1">
              <p className="font-medium">{resume.fileName}</p>
              <p className="flex items-center gap-1 text-sm text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-600"></span> Successfully parsed</p>
            </div>
            <button onClick={startOver} className="flex items-center gap-1 text-sm text-slate-600 hover:text-indigo-700"><Icon name="refresh" className="h-4 w-4" /> Re-upload</button>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <header className="mb-6 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700"><Icon name="sparkles" /></span>
              <div>
                <h2 className="text-lg font-medium">Parsed Resume Preview</h2>
                <p className="text-sm text-slate-500">Check what SkillMatch AI found. Remove anything wrong and add anything missing.</p>
              </div>
            </header>
            <ResumeEditor parsed={resume.parsed} onChange={(parsed) => setResume({ ...resume, parsed })} />
          </section>

          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
          <footer className="flex flex-wrap items-center justify-between gap-3">
            <button onClick={startOver} className="flex items-center gap-2 text-sm text-slate-600 hover:text-red-600"><Icon name="refresh" className="h-4 w-4" /> Discard &amp; Start Over</button>
            <button onClick={handleConfirm} disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Saving...' : 'Confirm & Continue to Job Description'} <Icon name="arrow" className="h-4 w-4" />
            </button>
          </footer>
        </div>
      )}
    </>
  );
}

export default UploadResume;
