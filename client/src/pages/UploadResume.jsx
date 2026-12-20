import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, FileUp, RotateCcw } from 'lucide-react';
import { apiFetch } from '../api.js';
import StepIndicator from '../components/StepIndicator.jsx';
import ResumeEditor from '../components/ResumeEditor.jsx';
import Status from '../components/Status.jsx';

const MAX_SIZE = 4 * 1024 * 1024; // 4 MB, same limit as the server
const primary = 'inline-flex items-center gap-2 rounded-md bg-accent-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700 disabled:opacity-50';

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
    <div className="max-w-3xl">
      <StepIndicator current={1} />
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">{resume ? 'Check your resume' : 'Upload your resume'}</h1>
      <p className="mt-2 max-w-prose text-zinc-600">
        {resume
          ? 'This is what the AI read. Remove anything wrong and add anything missing. Only what you confirm is compared with the job.'
          : 'We read your skills, experience and education so we can compare them with the job you want. Text-based PDF or .txt, up to 4 MB.'}
      </p>

      {!resume && (
        <form onSubmit={handleUpload} className="mt-8">
          {mode === 'file' ? (
            <label onDragOver={(e) => e.preventDefault()} onDrop={handleDrop}
              className="flex cursor-pointer items-center gap-4 rounded-lg border border-dashed border-zinc-300 p-6 transition-colors hover:border-accent-500 hover:bg-accent-50/40">
              <FileUp className="h-6 w-6 shrink-0 text-zinc-400" aria-hidden="true" />
              <span>
                <span className="block font-medium text-zinc-900">{file ? file.name : 'Drop your resume here, or click to browse'}</span>
                <span className="block text-sm text-zinc-500">{file ? `${(file.size / 1024).toFixed(0)} KB, ready to upload` : 'PDF or TXT, up to 4 MB. Scanned images are not supported.'}</span>
              </span>
              <input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={(e) => chooseFile(e.target.files[0])} className="sr-only" />
            </label>
          ) : (
            <div>
              <label htmlFor="pasted" className="text-sm font-medium text-zinc-900">Resume text</label>
              <textarea id="pasted" rows="12" value={pasted} onChange={(e) => setPasted(e.target.value)} maxLength="15000"
                placeholder="Paste the full text of your resume here"
                className="mt-1.5 w-full rounded-md border border-zinc-300 p-3 text-sm focus:border-accent-500 focus:outline-none" />
              <p className="text-right text-xs text-zinc-500">{pasted.length} / 15000</p>
            </div>
          )}
          <button type="button" onClick={() => setMode(mode === 'file' ? 'paste' : 'file')} className="mt-3 text-sm text-zinc-600 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900">
            {mode === 'file' ? 'Paste the text instead' : 'Upload a file instead'}
          </button>
          {error && status !== 'error' && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
          <Status status={status} error={error} loadingText="Reading your resume with AI. This takes 10 to 20 seconds." />
          <div className="mt-8">
            <button disabled={status === 'loading'} className={primary}>Upload and read <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        </form>
      )}

      {resume && (
        <>
          <p className="mt-8 flex items-center gap-3 border-b border-zinc-200 pb-6 text-sm">
            <FileText className="h-5 w-5 text-zinc-400" aria-hidden="true" />
            <span className="font-medium text-zinc-900">{resume.fileName}</span>
            <span className="text-green-700">Read successfully</span>
            <button onClick={startOver} className="ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Upload another
            </button>
          </p>
          <div className="mt-8"><ResumeEditor parsed={resume.parsed} onChange={(parsed) => setResume({ ...resume, parsed })} /></div>
          {error && <p className="mt-6 text-sm text-red-600" role="alert">{error}</p>}
          <footer className="mt-10 border-t border-zinc-200 pt-6">
            <button onClick={handleConfirm} disabled={saving} className={primary}>
              {saving ? 'Saving...' : 'Confirm and continue'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </footer>
        </>
      )}
    </div>
  );
}

export default UploadResume;
