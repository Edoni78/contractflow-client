export default function PageSection({ eyebrow, title, description, variant = 'app', children }) {
  const shell =
    variant === 'dev'
      ? 'border border-amber-900/40 bg-slate-950/80 ring-1 ring-amber-500/10'
      : 'border border-slate-700/50 bg-slate-900/30 ring-1 ring-white/5';

  return (
    <section className={`rounded-2xl ${shell} p-6 sm:p-8`}>
      <header className="mb-8 max-w-3xl">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">{title}</h2>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
        )}
      </header>
      <div className="space-y-8">{children}</div>
    </section>
  );
}
