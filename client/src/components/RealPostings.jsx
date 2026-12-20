import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiFetch } from '../api.js';
import Status from './Status.jsx';
import JobSource from './JobSource.jsx';

const PAGE_SIZE = 6;

// Component: searchable, paginated list of real postings imported into MongoDB (Lab 12 search + paging, Lab 14 fetch).
// Clicking a posting calls onPick(job), which fills the form on the Target job page.
function RealPostings({ selectedId, onPick }) {
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState(''); // what is typed in the box
  const [search, setSearch] = useState(''); // what was last searched for
  const [attempt, setAttempt] = useState(0);

  // Load one page of postings whenever the page or the search changes.
  useEffect(() => {
    async function load() {
      setStatus('loading');
      try {
        const query = new URLSearchParams({ type: 'imported', search, page: String(page), limit: String(PAGE_SIZE) });
        const json = await apiFetch(`/jobs/samples?${query}`);
        setJobs(json.data);
        setTotal(json.meta.total);
        setStatus('ready');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    }
    load();
  }, [page, search, attempt]);

  // Starts a new search from page 1.
  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchText.trim());
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section>
      <h2 className="text-lg font-semibold text-zinc-900">Real postings {status === 'ready' && <span className="font-sans text-sm font-normal text-zinc-500">{total}</span>}</h2>
      <p className="mt-1 text-sm text-zinc-500">Recent job ads from public job boards.</p>
      <form onSubmit={handleSearch} className="mt-3 flex gap-2" role="search">
        <label htmlFor="posting-search" className="sr-only">Search real postings</label>
        <input id="posting-search" value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Title or company"
          className="min-w-0 flex-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-accent-500 focus:outline-none" />
        <button aria-label="Search" className="rounded-md border border-zinc-300 px-2.5 text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900">
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {status !== 'ready' && <Status status={status} error={error} onRetry={() => setAttempt(attempt + 1)} />}
      {status === 'ready' && jobs.length === 0 && (
        <p className="mt-3 text-sm text-zinc-500">{search ? `No postings match "${search}".` : 'No real postings yet. Run npm run import:jobs.'}</p>
      )}
      {status === 'ready' && jobs.length > 0 && (
        <ul className="mt-3 divide-y divide-zinc-100 border-y border-zinc-100">
          {jobs.map((job) => {
            const selected = selectedId === job._id;
            return (
              <li key={job._id} className="py-2">
                <button type="button" onClick={() => onPick(job)} aria-pressed={selected}
                  className={`-mx-2 block w-[calc(100%+1rem)] rounded-md px-2 py-1.5 text-left transition-colors ${selected ? 'bg-accent-50' : 'hover:bg-zinc-50'}`}>
                  <span className={`block text-sm font-medium ${selected ? 'text-accent-700' : 'text-zinc-900'}`}>{job.title}</span>
                  {job.company && <span className="block text-xs text-zinc-500">{job.company}</span>}
                </button>
                <JobSource source={job.source} url={job.sourceUrl} className="mt-1" />
              </li>
            );
          })}
        </ul>
      )}
      {status === 'ready' && pages > 1 && (
        <div className="mt-3 flex items-center justify-between text-sm">
          <button type="button" onClick={() => setPage(page - 1)} disabled={page === 1} className="text-zinc-600 hover:text-zinc-900 disabled:opacity-40">Previous</button>
          <span className="text-zinc-500">Page {page} of {pages}</span>
          <button type="button" onClick={() => setPage(page + 1)} disabled={page === pages} className="text-zinc-600 hover:text-zinc-900 disabled:opacity-40">Next</button>
        </div>
      )}
    </section>
  );
}

export default RealPostings;
