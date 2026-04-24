export default function ResultBlock({ title, result, busy }) {
  if (!result && !busy) return null;
  return (
    <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3 font-mono text-xs">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-slate-400">
        <span>{title}</span>
        {busy && (
          <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-200">
            Sending…
          </span>
        )}
        {result && (
          <>
            <span
              className={
                result.ok
                  ? 'rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-200'
                  : 'rounded bg-rose-500/20 px-2 py-0.5 text-rose-200'
              }
            >
              {result.status} {result.statusText}
            </span>
            {result.location && (
              <span className="truncate text-indigo-300" title={result.location}>
                Location: {result.location}
              </span>
            )}
          </>
        )}
      </div>
      {result?.error && (
        <pre className="whitespace-pre-wrap text-rose-300">{result.error}</pre>
      )}
      {result?.data != null && (
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap text-slate-300">
          {typeof result.data === 'string'
            ? result.data
            : JSON.stringify(result.data, null, 2)}
        </pre>
      )}
      {result && result.data == null && result.ok && !result.error && (
        <p className="text-slate-500">No body (e.g. 204)</p>
      )}
    </div>
  );
}
