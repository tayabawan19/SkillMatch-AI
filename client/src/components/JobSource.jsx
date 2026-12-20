// The job sites we import from. Adzuna's terms ask for the name "Adzuna" linked to its website.
const SITES = {
  adzuna: { name: 'Adzuna', url: 'https://www.adzuna.co.uk' },
  arbeitnow: { name: 'Arbeitnow', url: 'https://www.arbeitnow.com' },
};
const linkClass = 'font-medium text-zinc-700 underline decoration-zinc-300 underline-offset-2 hover:decoration-zinc-700';

// Component: "Source: Adzuna · Original posting" for a real imported job (Lab 13 props).
// Shows nothing for jobs that were typed by the user or seeded (they have no source).
function JobSource({ source, url, className = '' }) {
  const site = SITES[source];
  if (!site) return null;
  return (
    // stopPropagation: clicking a link inside a clickable table row should not also open the row.
    <p className={`text-xs text-zinc-500 ${className}`} onClick={(e) => e.stopPropagation()}>
      Source: <a href={site.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{site.name}</a>
      {url && <> · <a href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>Original posting</a></>}
    </p>
  );
}

export default JobSource;
