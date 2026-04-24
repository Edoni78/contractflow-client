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

export default function UsersPanel({ effectiveBase, organizationId }) {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('employee');
  const [userGetId, setUserGetId] = useState('');
  const [userPostRes, setUserPostRes] = useState(null);
  const [userGetRes, setUserGetRes] = useState(null);
  const [userPostBusy, setUserPostBusy] = useState(false);
  const [userGetBusy, setUserGetBusy] = useState(false);

  const org = organizationId.trim();

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserPostBusy(true);
    setUserPostRes(null);
    try {
      const r = await api.createUser(effectiveBase, org, {
        name: userName,
        email: userEmail,
        role: userRole,
      });
      setUserPostRes(wrapError(r));
    } catch (err) {
      setUserPostRes(networkError(err));
    } finally {
      setUserPostBusy(false);
    }
  };

  const handleGetUser = async (e) => {
    e.preventDefault();
    setUserGetBusy(true);
    setUserGetRes(null);
    try {
      const r = await api.getUser(effectiveBase, userGetId.trim(), org || undefined);
      setUserGetRes(wrapError(r));
    } catch (err) {
      setUserGetRes(networkError(err));
    } finally {
      setUserGetBusy(false);
    }
  };

  return (
    <Card
      title="Users"
      subtitle="POST /api/Users uses X-Organization-Id only. GET /api/Users/{id}."
    >
      <form onSubmit={handleCreateUser} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Name</label>
            <input
              className={inputClass}
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              className={inputClass}
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              required
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Role</label>
          <select
            className={inputClass}
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
          >
            <option value="admin">admin</option>
            <option value="employee">employee</option>
            <option value="approver">approver</option>
          </select>
        </div>
        <button
          type="submit"
          className={btnPrimary}
          disabled={userPostBusy || !org}
          title={!org ? 'Set organization id' : undefined}
        >
          Create user
        </button>
        <ResultBlock title="POST /api/Users" result={userPostRes} busy={userPostBusy} />
      </form>

      <form onSubmit={handleGetUser} className="mt-8 space-y-4 border-t border-slate-800 pt-8">
        <div>
          <label className={labelClass}>User id</label>
          <input
            className={inputClass}
            value={userGetId}
            onChange={(e) => setUserGetId(e.target.value)}
            required
          />
        </div>
        <button type="submit" className={btnPrimary} disabled={userGetBusy}>
          GET user
        </button>
        <ResultBlock title="GET /api/Users/{id}" result={userGetRes} busy={userGetBusy} />
      </form>
    </Card>
  );
}
