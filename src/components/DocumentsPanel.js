import { useState } from 'react';
import * as api from '../api';
import Card from './Card';
import { btnGhost, btnPrimary, inputClass, labelClass } from './formStyles';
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

export default function DocumentsPanel({ effectiveBase, organizationId }) {
  const org = organizationId.trim();
  const orgHeader = org || undefined;

  const [docList, setDocList] = useState(null);
  const [docListBusy, setDocListBusy] = useState(false);
  const [docDetailId, setDocDetailId] = useState('');
  const [docDetail, setDocDetail] = useState(null);
  const [docDetailBusy, setDocDetailBusy] = useState(false);

  const [docTitle, setDocTitle] = useState('');
  const [docOwnerUserId, setDocOwnerUserId] = useState('');
  const [docInitialPath, setDocInitialPath] = useState('');
  const [docCreateRes, setDocCreateRes] = useState(null);
  const [docCreateBusy, setDocCreateBusy] = useState(false);

  const [wfDocId, setWfDocId] = useState('');
  const [wfActingUserId, setWfActingUserId] = useState('');
  const [wfStepsJson, setWfStepsJson] = useState(
    '[\n  { "approverId": "", "stepOrder": 1 }\n]'
  );
  const [wfRes, setWfRes] = useState(null);
  const [wfBusy, setWfBusy] = useState(false);

  const [arDocId, setArDocId] = useState('');
  const [arApproverUserId, setArApproverUserId] = useState('');
  const [arStepId, setArStepId] = useState('');
  const [approveRes, setApproveRes] = useState(null);
  const [rejectRes, setRejectRes] = useState(null);
  const [approveBusy, setApproveBusy] = useState(false);
  const [rejectBusy, setRejectBusy] = useState(false);

  const [verDocId, setVerDocId] = useState('');
  const [verActingUserId, setVerActingUserId] = useState('');
  const [verFilePath, setVerFilePath] = useState('');
  const [verRes, setVerRes] = useState(null);
  const [verBusy, setVerBusy] = useState(false);

  const handleListDocs = async () => {
    setDocListBusy(true);
    setDocList(null);
    try {
      const r = await api.listDocuments(effectiveBase, orgHeader);
      setDocList(wrapError(r));
    } catch (err) {
      setDocList(networkError(err));
    } finally {
      setDocListBusy(false);
    }
  };

  const handleGetDoc = async (e) => {
    e.preventDefault();
    setDocDetailBusy(true);
    setDocDetail(null);
    try {
      const r = await api.getDocument(
        effectiveBase,
        docDetailId.trim(),
        orgHeader
      );
      setDocDetail(wrapError(r));
    } catch (err) {
      setDocDetail(networkError(err));
    } finally {
      setDocDetailBusy(false);
    }
  };

  const handleCreateDoc = async (e) => {
    e.preventDefault();
    setDocCreateBusy(true);
    setDocCreateRes(null);
    try {
      const r = await api.createDocument(effectiveBase, orgHeader, {
        organizationId: org,
        ownerUserId: docOwnerUserId.trim(),
        title: docTitle,
        initialFilePath: docInitialPath,
      });
      setDocCreateRes(wrapError(r));
    } catch (err) {
      setDocCreateRes(networkError(err));
    } finally {
      setDocCreateBusy(false);
    }
  };

  const handleStartApproval = async (e) => {
    e.preventDefault();
    setWfBusy(true);
    setWfRes(null);
    let steps;
    try {
      steps = JSON.parse(wfStepsJson);
    } catch (err) {
      setWfRes({
        ok: false,
        status: 0,
        statusText: 'Parse',
        data: null,
        location: null,
        error: `Invalid steps JSON: ${err.message}`,
      });
      setWfBusy(false);
      return;
    }
    try {
      const r = await api.startApproval(
        effectiveBase,
        wfDocId.trim(),
        orgHeader,
        { actingUserId: wfActingUserId.trim(), steps }
      );
      setWfRes(wrapError(r));
    } catch (err) {
      setWfRes(networkError(err));
    } finally {
      setWfBusy(false);
    }
  };

  const arBody = () => ({
    organizationId: org,
    approverUserId: arApproverUserId.trim(),
    stepId: arStepId.trim(),
  });

  const handleApprove = async (e) => {
    e.preventDefault();
    setApproveBusy(true);
    setApproveRes(null);
    try {
      const r = await api.approveStep(
        effectiveBase,
        arDocId.trim(),
        orgHeader,
        arBody()
      );
      setApproveRes(wrapError(r));
    } catch (err) {
      setApproveRes(networkError(err));
    } finally {
      setApproveBusy(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    setRejectBusy(true);
    setRejectRes(null);
    try {
      const r = await api.rejectStep(
        effectiveBase,
        arDocId.trim(),
        orgHeader,
        arBody()
      );
      setRejectRes(wrapError(r));
    } catch (err) {
      setRejectRes(networkError(err));
    } finally {
      setRejectBusy(false);
    }
  };

  const handleAddVersion = async (e) => {
    e.preventDefault();
    setVerBusy(true);
    setVerRes(null);
    try {
      const r = await api.addDocumentVersion(
        effectiveBase,
        verDocId.trim(),
        orgHeader,
        {
          organizationId: org,
          actingUserId: verActingUserId.trim(),
          filePath: verFilePath,
        }
      );
      setVerRes(wrapError(r));
    } catch (err) {
      setVerRes(networkError(err));
    } finally {
      setVerBusy(false);
    }
  };

  const fillFromDetail = () => {
    const d = docDetail?.data;
    if (!d || typeof d !== 'object') return;
    if (d.id) {
      setWfDocId(String(d.id));
      setArDocId(String(d.id));
      setVerDocId(String(d.id));
    }
    const pending = (d.approvalSteps || []).find(
      (s) => String(s.status).toLowerCase() === 'pending'
    );
    if (pending) {
      setArStepId(String(pending.id));
      setArApproverUserId(String(pending.approverId));
    }
  };

  return (
    <Card
      title="Documents"
      subtitle="Send X-Organization-Id. Body organizationId on mutations must match the header."
    >
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={btnPrimary}
          onClick={handleListDocs}
          disabled={docListBusy}
        >
          GET /api/Documents — list
        </button>
      </div>
      <ResultBlock title="List" result={docList} busy={docListBusy} />

      <form onSubmit={handleGetDoc} className="mt-8 space-y-4 border-t border-slate-800 pt-8">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[12rem] flex-1">
            <label className={labelClass}>Document id</label>
            <input
              className={inputClass}
              value={docDetailId}
              onChange={(e) => setDocDetailId(e.target.value)}
              required
            />
          </div>
          <button type="submit" className={btnPrimary} disabled={docDetailBusy}>
            GET detail
          </button>
          <button
            type="button"
            className={btnGhost}
            onClick={fillFromDetail}
            disabled={!docDetail?.ok}
          >
            Copy ids → workflow forms
          </button>
        </div>
        <ResultBlock title="GET /api/Documents/{id}" result={docDetail} busy={docDetailBusy} />
      </form>

      <form onSubmit={handleCreateDoc} className="mt-8 space-y-4 border-t border-slate-800 pt-8">
        <p className="text-sm text-slate-400">
          POST /api/Documents — organizationId is taken from the header field above.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Title</label>
            <input
              className={inputClass}
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Owner user id</label>
            <input
              className={inputClass}
              value={docOwnerUserId}
              onChange={(e) => setDocOwnerUserId(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Initial file path</label>
            <input
              className={inputClass}
              value={docInitialPath}
              onChange={(e) => setDocInitialPath(e.target.value)}
              placeholder="e.g. C:\\docs\\draft.pdf"
              required
            />
          </div>
        </div>
        <button type="submit" className={btnPrimary} disabled={docCreateBusy || !org}>
          Create draft
        </button>
        <ResultBlock title="POST /api/Documents" result={docCreateRes} busy={docCreateBusy} />
      </form>

      <form
        onSubmit={handleStartApproval}
        className="mt-8 space-y-4 border-t border-slate-800 pt-8"
      >
        <h3 className="text-sm font-medium text-slate-200">
          POST /api/Documents/{'{id}'}/approval
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Document id</label>
            <input
              className={inputClass}
              value={wfDocId}
              onChange={(e) => setWfDocId(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Acting user id</label>
            <input
              className={inputClass}
              value={wfActingUserId}
              onChange={(e) => setWfActingUserId(e.target.value)}
              required
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Steps (JSON array)</label>
          <textarea
            className={`${inputClass} min-h-[120px] font-mono text-xs`}
            value={wfStepsJson}
            onChange={(e) => setWfStepsJson(e.target.value)}
            spellCheck={false}
          />
        </div>
        <button type="submit" className={btnPrimary} disabled={wfBusy}>
          Start approval
        </button>
        <ResultBlock title="Approval start" result={wfRes} busy={wfBusy} />
      </form>

      <div className="mt-8 space-y-6 border-t border-slate-800 pt-8">
        <h3 className="text-sm font-medium text-slate-200">Approve / reject current step</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label className={labelClass}>Document id</label>
            <input
              className={inputClass}
              value={arDocId}
              onChange={(e) => setArDocId(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Approver user id</label>
            <input
              className={inputClass}
              value={arApproverUserId}
              onChange={(e) => setArApproverUserId(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Step id</label>
            <input
              className={inputClass}
              value={arStepId}
              onChange={(e) => setArStepId(e.target.value)}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={`${btnPrimary} bg-emerald-700 hover:bg-emerald-600`}
            disabled={approveBusy}
            onClick={handleApprove}
          >
            POST …/approve
          </button>
          <button
            type="button"
            className={`${btnPrimary} bg-rose-700 hover:bg-rose-600`}
            disabled={rejectBusy}
            onClick={handleReject}
          >
            POST …/reject
          </button>
        </div>
        <ResultBlock title="Approve" result={approveRes} busy={approveBusy} />
        <ResultBlock title="Reject" result={rejectRes} busy={rejectBusy} />
      </div>

      <form onSubmit={handleAddVersion} className="mt-8 space-y-4 border-t border-slate-800 pt-8">
        <h3 className="text-sm font-medium text-slate-200">
          POST /api/Documents/{'{id}'}/versions
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Document id</label>
            <input
              className={inputClass}
              value={verDocId}
              onChange={(e) => setVerDocId(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Acting user id</label>
            <input
              className={inputClass}
              value={verActingUserId}
              onChange={(e) => setVerActingUserId(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>File path</label>
            <input
              className={inputClass}
              value={verFilePath}
              onChange={(e) => setVerFilePath(e.target.value)}
              required
            />
          </div>
        </div>
        <button type="submit" className={btnPrimary} disabled={verBusy}>
          Add version
        </button>
        <ResultBlock title="Add version" result={verRes} busy={verBusy} />
      </form>
    </Card>
  );
}
