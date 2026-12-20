import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api.js';
import StepIndicator from '../components/StepIndicator.jsx';
import Status from '../components/Status.jsx';
import JobList from '../components/JobList.jsx';

const MAX_CHARS = 8000;

// Page: choose or paste a job description, then start the analysis (Module 3, Lab 5 grid + Lab 13 forms).
function TargetJob() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [resumes, setResumes] = useState([]);
  const [samples, setSamples] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [form, setForm] = useState({ title: '', company: '', text: '' });
  const [jobId, setJobId] = useState(null); // set when a sample/saved job is used unchanged
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');

  // Load the user's resumes, the sample jobs and the saved jobs when the page opens (Lab 14).
  useEffect(() => {
    async function load() {
      try {
        const [r, s, j] = await Promise.all([apiFetch('/resumes'), apiFetch('/jobs/samples'), apiFetch('/jobs')]);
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
  }, []);

  // Typing in the form means it is a new job, so forget any chosen sample/saved job.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setJobId(null);
  }

  // Fills the form with a sample or saved job.
  function pickJob(job) {
    setForm({ title: job.title, company: job.company, text: job.text });
    setJobId(job._id);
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
  const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none';
  const chosenResume = resumes.find((resume) => resume._id === resumeId);

  if (status !== 'ready') return <Status status={status} error={error} />;

  if (analyzing) {
    return (
      <section className="mx-auto mt-16 max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <span className="mx-auto block h-12 w-12 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></span>
        <h1 className="mt-6 text-xl font-bold">Analyzing your fit...</h1>
        <p className="mt-2 text-slate-500">Reading the job requirements and comparing them with your resume. This usually takes 15 to 40 seconds.</p>
      </section>
    );
  }

  return (
    <>
      <StepIndicator current={2} />
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Target job</h1>
        <p className="text-slate-500">Paste the job description you want to apply for, or pick a sample.</p>
      </header>

      {resumes.length === 0 && (
        <p className="mb-6 rounded-lg bg-amber-50 p-4 text-amber-800">
          You need a confirmed resume first. <Link to="/resume" className="font-semibold underline">Upload your resume</Link>
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleAnalyze} className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="title" className="text-sm font-medium">Job title</label>
              <input id="title" name="title" value={form.title} onChange={handleChange} maxLength="120" required className={inputClass} />
            </div>
            <div>
              <label htmlFor="company" className="text-sm font-medium">Company (optional)</label>
              <input id="company" name="company" value={form.company} onChange={handleChange} maxLength="120" className={inputClass} />
            </div>
          </div>
          <label htmlFor="text" className="mt-4 block text-sm font-medium">Job description</label>
          <textarea id="text" name="text" rows="14" value={form.text} onChange={handleChange} maxLength={MAX_CHARS}
            placeholder="Paste the full job description, including requirements" className={inputClass} />
          <p className={`text-right text-xs ${form.text.length > MAX_CHARS - 500 ? 'text-amber-600' : 'text-slate-500'}`}>
            {form.text.length} / {MAX_CHARS} characters (minimum 100)
          </p>

          <footer className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 md:flex-row md:items-center md:justify-between">
            <div className="text-sm">
              <label htmlFor="resume" className="font-medium">Compare against: </label>
              <select id="resume" value={resumeId} onChange={(e) => setResumeId(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1">
                {resumes.map((resume) => (
                  <option key={resume._id} value={resume._id}>
                    {resume.fileName} ({new Date(resume.createdAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
              {chosenResume && <p className="mt-1 text-slate-500">{chosenResume.parsed.skills.length} skills confirmed</p>}
            </div>
            <button disabled={!isValid}
              className="rounded-lg bg-indigo-600 px-8 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
              Analyze
            </button>
          </footer>
          {analyzeError && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{analyzeError}</p>}
        </form>

        <aside className="space-y-6">
          <JobList title="Sample postings" note="Practice job descriptions (fictional companies)." jobs={samples}
            selectedId={jobId} onPick={pickJob} emptyText="No samples yet. Run npm run seed." />
          <JobList title="Your saved jobs" jobs={savedJobs} selectedId={jobId} onPick={pickJob}
            onDelete={deleteSavedJob} emptyText="Jobs you analyze are saved here." />
        </aside>
      </div>
    </>
  );
}

export default TargetJob;
