import { AlertCircle } from 'lucide-react';

// Reusable component: shows a loading state or an error state (Lab 14 status pattern).
// Usage: <Status status={status} error={error} onRetry={reload} />  It shows nothing when status is 'ready'.
// onRetry is optional: when given, the error state gets a "Try again" button.
function Status({ status, error, loadingText = 'Loading...', onRetry }) {
  if (status === 'loading') {
    return (
      <div className="flex items-center gap-3 py-16 text-sm text-zinc-500" role="status">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent-600 border-t-transparent motion-reduce:animate-none"></span>
        <span>{loadingText}</span>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="flex max-w-xl items-start gap-3 py-16" role="alert">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
        <div>
          <p className="font-medium text-zinc-900">Something went wrong</p>
          <p className="mt-1 text-sm text-zinc-600">{error || 'Please try again in a moment.'}</p>
          {onRetry && (
            <button onClick={onRetry}
              className="mt-4 rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600">
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }
  return null;
}

export default Status;
