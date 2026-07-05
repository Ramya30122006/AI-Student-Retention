export function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-soft">
      <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-semibold text-white">{title}</h1>
      <p className="mt-3 max-w-3xl text-lg text-slate-400">{description}</p>
    </div>
  );
}

export function LoadingState() {
  return <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 text-slate-400">Loading...</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-300">
      <p>{message || 'Something went wrong.'}</p>
      {onRetry ? (
        <button onClick={onRetry} className="mt-3 rounded-full bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950">
          Retry
        </button>
      ) : null}
    </div>
  );
}

export const inputClass = 'w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white';
export const btnPrimary = 'rounded-full bg-cyan-500 px-4 py-2 font-medium text-slate-950 disabled:opacity-60';
export const cardClass = 'rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-soft';
