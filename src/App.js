import { useCallback, useEffect, useState } from 'react';
import ApplicationSection from './components/ApplicationSection';
import AppFooter from './components/AppFooter';
import AppHeader from './components/AppHeader';
import DeveloperSection from './components/DeveloperSection';
import PageSection from './components/PageSection';

const LS_BASE = 'cf_api_base';
const LS_ORG = 'cf_org_id';

export default function App() {
  const [baseUrl, setBaseUrl] = useState(
    () => localStorage.getItem(LS_BASE) || ''
  );
  const [organizationId, setOrganizationId] = useState(
    () => localStorage.getItem(LS_ORG) || ''
  );

  useEffect(() => {
    localStorage.setItem(LS_BASE, baseUrl);
  }, [baseUrl]);
  useEffect(() => {
    localStorage.setItem(LS_ORG, organizationId);
  }, [organizationId]);

  const effectiveBase = baseUrl.trim();

  const handleOrgCreated = useCallback((data) => {
    if (data && typeof data === 'object' && data.id) {
      setOrganizationId(String(data.id));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <AppHeader />

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <PageSection
          eyebrow="App"
          title="Your workspace"
          description="Follow the steps: company → team → contracts. People you add here stay on this browser so you can pick them by name later."
          variant="app"
        >
          <ApplicationSection
            baseUrl={baseUrl}
            onBaseUrlChange={setBaseUrl}
            effectiveBase={effectiveBase}
            organizationId={organizationId}
            onOrganizationIdChange={setOrganizationId}
            onOrgCreated={handleOrgCreated}
          />
        </PageSection>

        <details className="group rounded-2xl border border-slate-800 bg-slate-950/50 ring-1 ring-white/5">
          <summary className="cursor-pointer list-none px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-400/90">
                  For developers
                </p>
                <p className="mt-0.5 text-sm text-slate-400">
                  Raw API calls, status codes, and JSON. Click to expand.
                </p>
              </div>
              <span className="rounded-full border border-slate-600 px-3 py-1 text-xs text-slate-300 group-open:bg-slate-800">
                Show
              </span>
            </div>
          </summary>
          <div className="border-t border-slate-800 px-5 py-6 sm:px-6">
            <p className="mb-6 text-sm text-slate-400">
              Uses the same connection as the app above. Set API base and workspace in the app
              section under &quot;Connection&quot; if you need to mirror requests here.
            </p>
            <div className="mb-6 grid gap-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
                  API base URL (optional if using dev proxy)
                </label>
                <input
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100"
                  placeholder="http://localhost:5043"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
                  Workspace key (same as app)
                </label>
                <input
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 font-mono text-xs text-slate-100"
                  placeholder="Organization id"
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                />
              </div>
            </div>
            <DeveloperSection
              effectiveBase={effectiveBase}
              organizationId={organizationId}
              onOrgCreated={handleOrgCreated}
            />
          </div>
        </details>
      </main>

      <AppFooter />
    </div>
  );
}
