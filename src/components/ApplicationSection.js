import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../api';
import { addTeamMember, clearTeam, loadTeam, saveTeam } from '../teamStorage';
import { btnGhost, btnPrimary, inputClass, labelClass } from './formStyles';

const ROLE_CHOICES = [
  { value: 'employee', label: 'Team member' },
  { value: 'approver', label: 'Approver — signs off on contracts' },
  { value: 'admin', label: 'Administrator' },
];

function flash(setter, message, isError = false, ms = 5000) {
  setter({ message, isError });
  window.setTimeout(() => setter(null), ms);
}

function personLabel(p) {
  return `${p.name} (${p.email})`;
}

export default function ApplicationSection({
  baseUrl,
  onBaseUrlChange,
  effectiveBase,
  organizationId,
  onOrganizationIdChange,
  onOrgCreated,
}) {
  const org = organizationId.trim();
  const orgHeader = org || undefined;

  const [banner, setBanner] = useState(null);
  const [tab, setTab] = useState('company');

  const [companyNameInput, setCompanyNameInput] = useState('');
  const [joinKey, setJoinKey] = useState('');
  const [orgDisplay, setOrgDisplay] = useState(null);
  const [orgBusy, setOrgBusy] = useState(false);

  const [team, setTeam] = useState([]);

  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('employee');
  const [inviteBusy, setInviteBusy] = useState(false);

  const [docs, setDocs] = useState([]);
  const [docsBusy, setDocsBusy] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailBusy, setDetailBusy] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newOwnerId, setNewOwnerId] = useState('');
  const [newFileLabel, setNewFileLabel] = useState('');
  const [createBusy, setCreateBusy] = useState(false);

  const [wfActingId, setWfActingId] = useState('');
  const [wfApproverId, setWfApproverId] = useState('');
  const [wfBusy, setWfBusy] = useState(false);

  const [signOffAsId, setSignOffAsId] = useState('');
  const [arBusy, setArBusy] = useState(null);

  const [verActingId, setVerActingId] = useState('');
  const [verFileLabel, setVerFileLabel] = useState('');
  const [verBusy, setVerBusy] = useState(false);

  const [leaveConfirm, setLeaveConfirm] = useState(false);

  useEffect(() => {
    setTeam(org ? loadTeam(org) : []);
  }, [org]);

  const refreshOrgDisplay = useCallback(async () => {
    if (!org) {
      setOrgDisplay(null);
      return;
    }
    setOrgBusy(true);
    try {
      const r = await api.getOrganization(effectiveBase, org, orgHeader);
      setOrgDisplay(r.ok ? r.data : { name: 'Your workspace', id: org });
    } catch {
      setOrgDisplay({ name: 'Your workspace', id: org });
    } finally {
      setOrgBusy(false);
    }
  }, [effectiveBase, org, orgHeader]);

  useEffect(() => {
    refreshOrgDisplay();
  }, [refreshOrgDisplay]);

  const refreshDocuments = useCallback(async () => {
    if (!org) return;
    setDocsBusy(true);
    try {
      const r = await api.listDocuments(effectiveBase, orgHeader);
      if (r.ok && Array.isArray(r.data)) setDocs(r.data);
      else setDocs([]);
    } catch {
      setDocs([]);
    } finally {
      setDocsBusy(false);
    }
  }, [effectiveBase, org, orgHeader]);

  useEffect(() => {
    if (org && tab === 'contracts') refreshDocuments();
  }, [org, tab, refreshDocuments]);

  const loadDetail = useCallback(
    async (id) => {
      if (!id || !org) {
        setDetail(null);
        return;
      }
      setDetailBusy(true);
      try {
        const r = await api.getDocument(effectiveBase, id, orgHeader);
        setDetail(r.ok ? r.data : null);
      } catch {
        setDetail(null);
      } finally {
        setDetailBusy(false);
      }
    },
    [effectiveBase, org, orgHeader]
  );

  useEffect(() => {
    if (!selectedDocId || !org) {
      setDetail(null);
      return;
    }
    loadDetail(selectedDocId);
  }, [selectedDocId, org, loadDetail]);

  const pendingStep = useMemo(
    () =>
      detail?.approvalSteps?.find(
        (s) => String(s.status).toLowerCase() === 'pending'
      ) || null,
    [detail]
  );

  useEffect(() => {
    if (pendingStep?.approverId) {
      setSignOffAsId(String(pendingStep.approverId));
    }
  }, [pendingStep]);

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      const r = await api.createOrganization(effectiveBase, {
        name: companyNameInput.trim(),
      });
      const id = api.extractCreatedId(r) || (r.data && r.data.id);
      if (r.ok && id) {
        onOrgCreated({ id, name: companyNameInput.trim() });
        setCompanyNameInput('');
        flash(setBanner, 'Your company workspace is ready. Next, add your team.');
        setTab('team');
      } else {
        flash(setBanner, 'We could not create the workspace. Check your connection.', true);
      }
    } catch (err) {
      flash(setBanner, String(err.message || err), true);
    }
  };

  const handleJoinWorkspace = (e) => {
    e.preventDefault();
    const key = joinKey.trim();
    if (!key) return;
    onOrganizationIdChange(key);
    setJoinKey('');
    flash(setBanner, 'You are now connected to that workspace.');
    setTab('team');
  };

  const handleLeaveWorkspace = () => {
    if (!leaveConfirm) {
      setLeaveConfirm(true);
      return;
    }
    clearTeam(org);
    onOrganizationIdChange('');
    setSelectedDocId('');
    setDocs([]);
    setDetail(null);
    setLeaveConfirm(false);
    setTab('company');
    flash(setBanner, 'You have left this workspace on this browser.');
  };

  const handleAddPerson = async (e) => {
    e.preventDefault();
    if (!org) return;
    setInviteBusy(true);
    try {
      const r = await api.createUser(effectiveBase, org, {
        name: inviteName.trim(),
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      const id = api.extractCreatedId(r);
      if (r.ok && id) {
        const member = {
          id,
          name: inviteName.trim(),
          email: inviteEmail.trim(),
          role: inviteRole,
        };
        const next = addTeamMember(org, member);
        setTeam(next);
        setInviteName('');
        setInviteEmail('');
        flash(setBanner, `${member.name} is now on your team for this browser.`);
      } else {
        flash(
          setBanner,
          'Could not add this person. The email may already exist for this workspace.',
          true
        );
      }
    } catch (err) {
      flash(setBanner, String(err.message || err), true);
    } finally {
      setInviteBusy(false);
    }
  };

  const handleRemoveFromRoster = (id) => {
    if (!org) return;
    const next = team.filter((p) => p.id !== id);
    saveTeam(org, next);
    setTeam(next);
  };

  const filePathFromLabel = (label) => {
    const t = label.trim();
    if (!t) return '';
    if (t.includes('\\') || t.includes('/')) return t;
    return `Documents/${t.replace(/^\/+/, '')}`;
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    if (!org || !newOwnerId) return;
    setCreateBusy(true);
    try {
      const path = filePathFromLabel(newFileLabel || `${newTitle.trim() || 'Contract'}.pdf`);
      const r = await api.createDocument(effectiveBase, orgHeader, {
        organizationId: org,
        ownerUserId: newOwnerId,
        title: newTitle.trim(),
        initialFilePath: path,
      });
      if (r.ok) {
        setNewTitle('');
        setNewFileLabel('');
        flash(setBanner, 'Draft contract created.');
        refreshDocuments();
        const newId = api.extractCreatedId(r);
        if (newId) setSelectedDocId(newId);
      } else {
        flash(setBanner, 'Could not create the contract.', true);
      }
    } catch (err) {
      flash(setBanner, String(err.message || err), true);
    } finally {
      setCreateBusy(false);
    }
  };

  const handleSendForApproval = async (e) => {
    e.preventDefault();
    if (!selectedDocId || !wfActingId || !wfApproverId) return;
    setWfBusy(true);
    try {
      const r = await api.startApproval(effectiveBase, selectedDocId, orgHeader, {
        actingUserId: wfActingId,
        steps: [{ approverId: wfApproverId, stepOrder: 1 }],
      });
      if (r.ok) {
        flash(setBanner, 'Approval request sent.');
        loadDetail(selectedDocId);
        refreshDocuments();
      } else {
        flash(setBanner, 'Could not start approval. Check that the contract is ready.', true);
      }
    } catch (err) {
      flash(setBanner, String(err.message || err), true);
    } finally {
      setWfBusy(false);
    }
  };

  const handleApproveReject = async (kind) => {
    if (!selectedDocId || !org || !pendingStep || !signOffAsId) return;
    setArBusy(kind);
    const body = {
      organizationId: org,
      approverUserId: signOffAsId,
      stepId: String(pendingStep.id),
    };
    try {
      const fn = kind === 'approve' ? api.approveStep : api.rejectStep;
      const r = await fn(effectiveBase, selectedDocId, orgHeader, body);
      if (r.ok) {
        flash(
          setBanner,
          kind === 'approve' ? 'Approved. Thank you.' : 'Sent back to the team.',
          false
        );
        loadDetail(selectedDocId);
        refreshDocuments();
      } else {
        flash(
          setBanner,
          'That did not go through. Make sure you are signing as the person currently asked to approve.',
          true
        );
      }
    } catch (err) {
      flash(setBanner, String(err.message || err), true);
    } finally {
      setArBusy(null);
    }
  };

  const handleAddVersion = async (e) => {
    e.preventDefault();
    if (!selectedDocId || !org || !verActingId) return;
    setVerBusy(true);
    try {
      const path = filePathFromLabel(verFileLabel || 'Updated.pdf');
      const r = await api.addDocumentVersion(effectiveBase, selectedDocId, orgHeader, {
        organizationId: org,
        actingUserId: verActingId,
        filePath: path,
      });
      if (r.ok) {
        flash(setBanner, 'New version recorded.');
        setVerFileLabel('');
        loadDetail(selectedDocId);
        refreshDocuments();
      } else {
        flash(setBanner, 'Could not add the new version.', true);
      }
    } catch (err) {
      flash(setBanner, String(err.message || err), true);
    } finally {
      setVerBusy(false);
    }
  };

  const teamSelect = (value, onChange, options = {}) => (
    <select
      className={inputClass}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={options.disabled}
    >
      <option value="">Choose someone…</option>
      {team.map((p) => (
        <option key={p.id} value={p.id}>
          {personLabel(p)}
        </option>
      ))}
    </select>
  );

  if (!org) {
    return (
      <div className="space-y-8">
        {banner && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              banner.isError
                ? 'border-rose-500/40 bg-rose-950/40 text-rose-100'
                : 'border-emerald-500/30 bg-emerald-950/30 text-emerald-100'
            }`}
          >
            {banner.message}
          </div>
        )}

        <div className="rounded-2xl border border-slate-700/60 bg-slate-900/40 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-white">Welcome</h2>
          <p className="mt-2 text-sm text-slate-400">
            Start a new company workspace, or connect with a key your IT admin shared with you.
          </p>

          <form onSubmit={handleCreateCompany} className="mt-8 max-w-md space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              New company
            </p>
            <div>
              <label className={labelClass}>Company or team name</label>
              <input
                className={inputClass}
                value={companyNameInput}
                onChange={(e) => setCompanyNameInput(e.target.value)}
                placeholder="e.g. Northwind Legal"
                required
              />
            </div>
            <button type="submit" className={btnPrimary}>
              Create workspace
            </button>
          </form>

          <details className="mt-10 max-w-lg rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <summary className="cursor-pointer text-sm font-medium text-slate-200">
              I already have a workspace key
            </summary>
            <form onSubmit={handleJoinWorkspace} className="mt-4 space-y-3">
              <p className="text-xs text-slate-500">
                Paste the key exactly as provided. You will not need it again day-to-day after
                connecting.
              </p>
              <input
                className={`${inputClass} font-mono text-xs`}
                value={joinKey}
                onChange={(e) => setJoinKey(e.target.value)}
                placeholder="Workspace key"
              />
              <button type="submit" className={btnPrimary}>
                Connect
              </button>
            </form>
          </details>

          <details className="mt-6 max-w-lg rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <summary className="cursor-pointer text-sm font-medium text-slate-200">
              Connection (optional)
            </summary>
            <p className="mt-3 text-xs text-slate-500">
              Leave blank if your IT set up the normal address. Otherwise enter the server
              address they gave you.
            </p>
            <label className={`${labelClass} mt-2`}>Server address</label>
            <input
              className={inputClass}
              value={baseUrl}
              onChange={(e) => onBaseUrlChange(e.target.value)}
              placeholder="Usually left blank in the office"
            />
          </details>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            banner.isError
              ? 'border-rose-500/40 bg-rose-950/40 text-rose-100'
              : 'border-emerald-500/30 bg-emerald-950/30 text-emerald-100'
          }`}
        >
          {banner.message}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-xl border border-slate-700/50 bg-slate-950/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Signed in to
          </p>
          <p className="text-lg font-semibold text-white">
            {orgBusy ? 'Loading…' : orgDisplay?.name || 'Your workspace'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['company', 'team', 'contracts'].map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={
                tab === id
                  ? `${btnPrimary} ring-2 ring-indigo-400/40`
                  : `${btnGhost} border-slate-600 py-2`
              }
            >
              {id === 'company' && 'Company'}
              {id === 'team' && 'Team'}
              {id === 'contracts' && 'Contracts'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'company' && (
        <div className="rounded-xl border border-slate-700/60 bg-slate-900/30 p-5 sm:p-6">
          <h3 className="text-base font-semibold text-white">Company & connection</h3>
          <p className="mt-1 text-sm text-slate-400">
            Your browser remembers this workspace. Only use &quot;Leave workspace&quot; if you
            are switching companies on this computer.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              className={leaveConfirm ? `${btnPrimary} bg-rose-700 hover:bg-rose-600` : btnGhost}
              onClick={handleLeaveWorkspace}
            >
              {leaveConfirm ? 'Click again to confirm leave' : 'Leave this workspace'}
            </button>
            <button type="button" className={btnGhost} onClick={() => setLeaveConfirm(false)}>
              Cancel
            </button>
          </div>

          <details className="mt-8 rounded-lg border border-slate-800 bg-slate-950/50 p-4">
            <summary className="cursor-pointer text-sm font-medium text-slate-200">
              Connection & workspace key (for IT)
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Server address</label>
                <input
                  className={inputClass}
                  value={baseUrl}
                  onChange={(e) => onBaseUrlChange(e.target.value)}
                  placeholder="Blank = default office setup"
                />
              </div>
              <div>
                <label className={labelClass}>Workspace key</label>
                <input
                  className={`${inputClass} font-mono text-xs`}
                  value={organizationId}
                  onChange={(e) => onOrganizationIdChange(e.target.value)}
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              You normally do not need to change this after the first day.
            </p>
          </details>
        </div>
      )}

      {tab === 'team' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-700/60 bg-slate-900/30 p-5 sm:p-6">
            <h3 className="text-base font-semibold text-white">Add someone</h3>
            <p className="mt-1 text-sm text-slate-400">
              Add people you work with. They appear in your lists so you never have to paste
              technical IDs.
            </p>
            <form onSubmit={handleAddPerson} className="mt-6 space-y-4">
              <div>
                <label className={labelClass}>Full name</label>
                <input
                  className={inputClass}
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Work email</label>
                <input
                  type="email"
                  className={inputClass}
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Their role</label>
                <select
                  className={inputClass}
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  {ROLE_CHOICES.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className={btnPrimary} disabled={inviteBusy}>
                Add to team
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-slate-700/60 bg-slate-900/30 p-5 sm:p-6">
            <h3 className="text-base font-semibold text-white">People on this browser</h3>
            <p className="mt-1 text-sm text-slate-400">
              This list is saved on your device for this workspace. If someone was added on
              another computer, add them here too.
            </p>
            {team.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">No one yet. Add your first teammate.</p>
            ) : (
              <ul className="mt-6 divide-y divide-slate-800 rounded-lg border border-slate-800">
                {team.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-white">{p.name}</p>
                      <p className="text-sm text-slate-400">{p.email}</p>
                      <p className="text-xs text-slate-500">
                        {ROLE_CHOICES.find((r) => r.value === p.role)?.label || p.role}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={btnGhost}
                      onClick={() => handleRemoveFromRoster(p.id)}
                    >
                      Remove from list
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === 'contracts' && (
        <div className="space-y-8">
          {team.length === 0 ? (
            <div className="rounded-xl border border-amber-900/40 bg-amber-950/20 p-5 text-sm text-amber-100">
              Add at least one person on the <strong>Team</strong> tab so you can choose who
              owns a contract and who approves it.
            </div>
          ) : null}

          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-white">Your contracts</h3>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={refreshDocuments}
                  disabled={docsBusy}
                >
                  {docsBusy ? 'Refreshing…' : 'Refresh'}
                </button>
              </div>
              <div className="max-h-[28rem] overflow-auto rounded-lg border border-slate-800">
                {docs.length === 0 ? (
                  <p className="p-4 text-sm text-slate-500">No contracts yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-800">
                    {docs.map((d) => (
                      <li key={d.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedDocId(String(d.id))}
                          className={`flex w-full flex-col items-start gap-1 px-4 py-3 text-left text-sm transition hover:bg-slate-800/60 ${
                            selectedDocId === String(d.id)
                              ? 'bg-indigo-950/60 text-white'
                              : 'text-slate-300'
                          }`}
                        >
                          <span className="font-medium">{d.title}</span>
                          <span className="text-xs text-slate-500">
                            {d.status} · version {d.latestVersionNumber ?? '—'}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-3">
              <form
                onSubmit={handleCreateContract}
                className="rounded-xl border border-slate-700/60 bg-slate-900/30 p-5 space-y-4"
              >
                <h3 className="text-base font-semibold text-white">New draft contract</h3>
                <div>
                  <label className={labelClass}>Contract title</label>
                  <input
                    className={inputClass}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. 2026 Office lease"
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Who owns this contract?</label>
                  {teamSelect(newOwnerId, setNewOwnerId, { disabled: team.length === 0 })}
                </div>
                <div>
                  <label className={labelClass}>File name (optional)</label>
                  <input
                    className={inputClass}
                    value={newFileLabel}
                    onChange={(e) => setNewFileLabel(e.target.value)}
                    placeholder="e.g. Lease-draft.pdf — we fill in a simple path for you"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    If you leave this blank, we use the contract title. Your IT folder rules may
                    still apply on the server.
                  </p>
                </div>
                <button
                  type="submit"
                  className={btnPrimary}
                  disabled={createBusy || team.length === 0 || !newOwnerId}
                >
                  Create draft
                </button>
              </form>

              {selectedDocId && (
                <div className="rounded-xl border border-slate-700/60 bg-slate-900/30 p-5 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Selected contract
                      </p>
                      {detailBusy && (
                        <p className="text-xs text-slate-500">Loading details…</p>
                      )}
                    </div>
                  </div>

                  {detail && (
                    <>
                      <div>
                        <h4 className="text-lg font-semibold text-white">{detail.title}</h4>
                        <p className="mt-1 text-sm text-slate-400">Status: {detail.status}</p>
                      </div>

                      {pendingStep ? (
                        <div className="rounded-lg border border-indigo-500/30 bg-indigo-950/30 p-4">
                          <p className="text-sm font-medium text-white">Waiting on approval</p>
                          <p className="mt-1 text-sm text-slate-400">
                            Someone needs to sign off on this step before the contract can move
                            forward.
                          </p>
                          <div className="mt-4">
                            <label className={labelClass}>You are signing as</label>
                            {teamSelect(signOffAsId, setSignOffAsId)}
                            <p className="mt-1 text-xs text-slate-500">
                              Choose the person who is actually approving right now.
                            </p>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              type="button"
                              className={`${btnPrimary} bg-emerald-700 hover:bg-emerald-600`}
                              disabled={!!arBusy || !signOffAsId}
                              onClick={() => handleApproveReject('approve')}
                            >
                              {arBusy === 'approve' ? 'Working…' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              className={`${btnPrimary} bg-rose-700 hover:bg-rose-600`}
                              disabled={!!arBusy || !signOffAsId}
                              onClick={() => handleApproveReject('reject')}
                            >
                              {arBusy === 'reject' ? 'Working…' : 'Send back'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">
                          No approval step is waiting right now.
                        </p>
                      )}

                      <form onSubmit={handleSendForApproval} className="space-y-4 border-t border-slate-800 pt-5">
                        <p className="text-sm font-medium text-white">Send for approval</p>
                        <p className="text-xs text-slate-500">
                          Starts a simple one-step approval. For more steps, use the developer
                          tools below.
                        </p>
                        <div>
                          <label className={labelClass}>Who is sending it?</label>
                          {teamSelect(wfActingId, setWfActingId)}
                        </div>
                        <div>
                          <label className={labelClass}>Who must approve first?</label>
                          {teamSelect(wfApproverId, setWfApproverId)}
                        </div>
                        <button type="submit" className={btnPrimary} disabled={wfBusy}>
                          Send for approval
                        </button>
                      </form>

                      <form onSubmit={handleAddVersion} className="space-y-4 border-t border-slate-800 pt-5">
                        <p className="text-sm font-medium text-white">Upload a new version</p>
                        <p className="text-xs text-slate-500">
                          Record where the updated file lives. Use the same kind of file name as
                          above if you are unsure.
                        </p>
                        <div>
                          <label className={labelClass}>Who is uploading?</label>
                          {teamSelect(verActingId, setVerActingId)}
                        </div>
                        <div>
                          <label className={labelClass}>File name or path</label>
                          <input
                            className={inputClass}
                            value={verFileLabel}
                            onChange={(e) => setVerFileLabel(e.target.value)}
                            placeholder="e.g. Lease-revised.pdf"
                          />
                        </div>
                        <button type="submit" className={btnPrimary} disabled={verBusy}>
                          Save new version
                        </button>
                      </form>
                    </>
                  )}

                  {!detail && !detailBusy && (
                    <p className="text-sm text-slate-500">Could not load this contract.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
