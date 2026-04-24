import { useState } from 'react';
import * as api from '../api';
import Card from './Card';
import { btnPrimary, inputClass, labelClass } from './formStyles';
import ResultBlock from './ResultBlock';

function wrapError(r) {
  return { ...r, error: r.ok ? null : r.data?.message || r.data };
}

function networkError(err) {
  return {
    ok: false,
    status: 0,
    statusText: 'Network',
    data: null,
    location: null,
    error: String(err.message || err),
  };
}

export default function OrganizationsPanel({
  effectiveBase,
  organizationId,
  onOrgCreated,
}) {
  const [orgName, setOrgName] = useState('');
  const [orgGetId, setOrgGetId] = useState('');
  const [orgPostRes, setOrgPostRes] = useState(null);
  const [orgGetRes, setOrgGetRes] = useState(null);
  const [orgPostBusy, setOrgPostBusy] = useState(false);
  const [orgGetBusy, setOrgGetBusy] = useState(false);

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    setOrgPostBusy(true);
    setOrgPostRes(null);
    try {
      const r = await api.createOrganization(effectiveBase, { name: orgName });
      setOrgPostRes(wrapError(r));
      if (r.ok && r.data) onOrgCreated?.(r.data);
    } catch (err) {
      setOrgPostRes(networkError(err));
    } finally {
      setOrgPostBusy(false);
    }
  };

  const handleGetOrg = async (e) => {
    e.preventDefault();
    setOrgGetBusy(true);
    setOrgGetRes(null);
    try {
      const r = await api.getOrganization(
        effectiveBase,
        orgGetId.trim(),
        organizationId.trim() || undefined
      );
      setOrgGetRes(wrapError(r));
    } catch (err) {
      setOrgGetRes(networkError(err));
    } finally {
      setOrgGetBusy(false);
    }
  };

  return (
    <Card
      title="Organizations"
      subtitle="POST /api/Organizations (no tenant header). GET /api/Organizations/{id}."
    >
      <form onSubmit={handleCreateOrg} className="space-y-4">
        <div>
          <label className={labelClass}>Create — name</label>
          <input
            className={inputClass}
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            required
          />
        </div>
        <button type="submit" className={btnPrimary} disabled={orgPostBusy}>
          Create organization
        </button>
        <ResultBlock
          title="POST /api/Organizations"
          result={orgPostRes}
          busy={orgPostBusy}
        />
      </form>

      <form onSubmit={handleGetOrg} className="mt-8 space-y-4 border-t border-slate-800 pt-8">
        <div>
          <label className={labelClass}>Get by id</label>
          <input
            className={inputClass}
            value={orgGetId}
            onChange={(e) => setOrgGetId(e.target.value)}
            placeholder="GUID"
            required
          />
        </div>
        <button type="submit" className={btnPrimary} disabled={orgGetBusy}>
          GET organization
        </button>
        <ResultBlock
          title="GET /api/Organizations/{id}"
          result={orgGetRes}
          busy={orgGetBusy}
        />
      </form>
    </Card>
  );
}
