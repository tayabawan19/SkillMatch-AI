import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '../api.js';
import StepIndicator from '../components/StepIndicator.jsx';
import Status from '../components/Status.jsx';
import JobList from '../components/JobList.jsx';
import JobSource from '../components/JobSource.jsx';
import RealPostings from '../components/RealPostings.jsx';

const MAX_CHARS = 8000;
const inputClass = 'mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-accent-500 focus:outline-none';

// Page: choose or paste a job description, then start the analysis (Module 3, Lab 5 grid + Lab 13 forms).
function TargetJob() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0); // "Try again" adds 1, which re-runs the effect
  const [resumes, setResumes] = useState([]);
  const [samples, setSamples] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [form, setForm] = useState({ title: '', company: '', text: '' });
  const [jobId, setJobId] = useState(null); // set when a sample/saved job is used unchanged
  const [picked, setPicked] = useState(null); // the chosen job, to show where a real posting came from
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');

  // Load the user's resumes, the sample jobs and the saved jobs when the page opens (Lab 14).
  useEffect(() => {
    async function load() {
      setStatus('loading');
      try {
        const [r, s, j] = await Promise.all([apiFetch('/resumes'), apiFetch('/jobs/samples?type=practice&limit=50'), apiFetch('/jobs')]);
        const confirmed = r.data.filter((resume) => resume.confirmed);
        setResumes(confirmed);
        if (confirmed.length > 0) setResumeId(confirmed[0]._id); // newest confirmed resume
        setSamples(s.data);
        setSavedJobs(j.data);
        setStatus('ready');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    }
    load();
  }, [attempt]);

  // Typing in the form means it is a new job, so forget any chosen sample/saved job.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setJobId(null);
    setPicked(null);
  }

  // Fills the form with a sample or saved job.
  function pickJob(job) {
    setForm({ title: job.title, company: job.company, text: job.text });
    setJobId(job._id);
    setPicked(job);
  }

  // Deletes one saved job after the user confirms.
  async function deleteSavedJob(id) {
    if (!window.confirm('Delete this saved job?')) return;
    try {
      await apiFetch(`/jobs/${id}`, { method: 'DELETE' });
      setSavedJobs(savedJobs.filter((job) => job._id !== id));
      if (jobId === id) setJobId(null);
    } catch (err) {
      setAnalyzeError(err.message);
    }
  }

  // Saves the job if it is new, then asks the server to run the analysis and opens the results.
  async function handleAnalyze(event) {
    event.preventDefault();
    setAnalyzing(true);
    setAnalyzeError('');
    try {
      let id = jobId;
      if (!id) {
        const created = await apiFetch('/jobs', { method: 'POST', body: form });
        id = created.data._id;
      }
      const json = await apiFetch('/analyses', { method: 'POST', body: { resumeId, jobId: id } });
      navigate(`/analyses/${json.data._id}`);
    } catch (err) {
      setAnalyzeError(err.message);
      setAnalyzing(false);
    }
  }

  const isValid = resumeId && form.title.trim().length >= 2 && form.text.trim().length >= 100 && form.text.length <= MAX_CHARS;

  if (status !== 'ready') return <Status status={status} error={error} onRetry={() => setAttempt(attempt + 1)} />;
  if (analyzing) return <Status status="loading" loadingText="Comparing your resume with the job. This usually takes 15 to 40 seconds." />;

  return (
    <>
      <StepIndicator current={2} />
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Target job</h1>
      <p className="mt-2 max-w-prose text-zinc-600">Paste the job description you want to apply for, or pick a real or sample posting from the lists.</p>

      {resumes.length === 0 && (
        <p className="mt-6 border-l-2 border-amber-500 pl-3 text-sm text-zinc-700">
          You need a confirmed resume first. <Link to="/resume" className="font-medium text-accent-600 hover:text-accent-700">Upload your resume</Link>
        </p>
      )}

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[1.6fr_1fr]">
        <form onSubmit={handleAnalyze}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="title" className="text-sm font-medium text-zinc-900">Job title</label>
              <input id="title" name="title" value={form.title} onChange={handleChange} maxLength="120" required className={inputClass} />
            </div>
            <div>
              <label htmlFor="company" className="text-sm font-medium text-zinc-900">Company <span className="font-normal text-zinc-500">(optional)</span></label>
              <input id="company" name="company" value={form.company} onChange={handleChange} maxLength="120" className={inputClass} />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <label htmlFor="text" className="text-sm font-medium text-zinc-900">Job description</label>
            <button type="button" onClick={() => { setForm({ title: '', company: '', text: '' }); setJobId(null); setPicked(null); }} className="text-sm text-zinc-500 hover:text-zinc-900">Clear</button>
          </div>
          <textarea id="text" name="text" rows="16" value={form.text} onChange={handleChange} maxLength={MAX_CHARS}
            placeholder="Paste the full job description, including the requirements" className={`${inputClass} leading-relaxed`} />
          <p className={`mt-1 text-xs ${form.text.length > MAX_CHARS - 500 ? 'text-amber-600' : 'text-zinc-500'}`}>
            {form.text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters, at least 100
          </p>
          {picked && <JobSource source={picked.source} url={picked.sourceUrl} className="mt-1" />}

          <footer className="mt-8 flex flex-col gap-4 border-t border-zinc-200 pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <label htmlFor="resume" className="text-sm font-medium text-zinc-900">Compare with</label>
              <select id="resume" value={resumeId} onChange={(e) => setResumeId(e.target.value)} className={`${inputClass} sm:w-72`}>
                {resumes.map((resume) => (
                  <option key={resume._id} value={resume._id}>{resume.fileName} ({new Date(resume.createdAt).toLocaleDateString()})</option>
                ))}
              </select>
            </div>
            <button disabled={!isValid}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-accent-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-40">
              Analyze my fit <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </footer>
          {analyzeError && <p className="mt-4 text-sm text-red-600" role="alert">{analyzeError}</p>}
        </form>

        <aside className="space-y-10">
          <RealPostings selectedId={jobId} onPick={pickJob} />
          <JobList title="Sample postings" note="Practice job descriptions from fictional companies." jobs={samples}
            selectedId={jobId} onPick={pickJob} emptyText="No samples yet. Run npm run seed." />
          <JobList title="Your saved jobs" jobs={savedJobs} selectedId={jobId} onPick={pickJob}
            onDelete={deleteSavedJob} emptyText="Jobs you analyze are saved here." />
        </aside>
      </div>
    </>
  );
}

export default TargetJob;
