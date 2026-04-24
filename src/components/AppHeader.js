export default function AppHeader() {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/90 px-4 py-5 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-semibold tracking-tight text-white">ContractFlow</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Set up your company workspace, add your team, then create and approve contracts—without
          dealing with technical identifiers in day-to-day work.
        </p>
      </div>
    </header>
  );
}
