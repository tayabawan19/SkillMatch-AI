// Reusable component: shows a loading message or an error message (Lab 14 status pattern).
// Usage: <Status status={status} error={error} />  It shows nothing when status is 'ready'.
function Status({ status, error, loadingText = 'Loading...' }) {
  if (status === 'loading') {
    return (
      <div className="flex items-center gap-3 p-6 text-slate-500" role="status">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></span>
        <span>{loadingText}</span>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
        {error || 'Something went wrong.'}
      </div>
    );
  }
  return null;
}

export default Status;
