import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, MapPin, ShieldCheck, XCircle } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatCategory, formatDate, getApiErrorMessage } from '../../services/formatUtils';
import { formatServiceType } from '../../services/serviceCategories';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';
import LiveRefreshButton from '../../components/LiveRefreshButton';

export default function MechanicApprovalsPage() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [target, setTarget] = useState(null); // { mechanic, status }
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const loadPending = useCallback(async ({ silent = false } = {}) => {
    try {
      const data = await adminService.getPendingMechanics();
      setPending(data);
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load approval requests.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  useAutoRefresh(() => loadPending({ silent: true }), 12000);

  async function handleConfirm() {
    if (!target) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await adminService.updateMechanicApproval(target.mechanic.id, target.status, remarks);
      setPending((prev) => prev.filter((m) => m.id !== target.mechanic.id));
      setSuccess(
        target.status === 'APPROVED'
          ? `${target.mechanic.fullName} has been approved and can now receive bookings.`
          : `${target.mechanic.fullName}'s registration has been rejected.`
      );
      setTarget(null);
      setRemarks('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update approval status.'));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader text="Loading pending mechanic approvals..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mechanic Approval Requests</h1>
          <p className="page-subtitle">
            Only approved mechanics appear in customer search results and receive bookings.
          </p>
        </div>
        <LiveRefreshButton onRefresh={() => loadPending({ silent: true })} />
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {pending.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No pending approval requests"
          description="All submitted mechanic registrations have been reviewed."
        />
      ) : (
        <div className="cards-grid">
          {pending.map((m) => (
            <article key={m.id} className="mechanic-card">
              <div>
                <h3>{m.fullName}</h3>
                <p className="text-xs text-muted">{m.email ? `${m.email} · ` : ''}{m.phone}</p>
                {m.workshopName && <p className="text-xs font-medium mt-2">{m.workshopName}</p>}
              </div>

              <div className="flex flex-wrap gap-2">
                {m.serviceTypes?.length
                  ? m.serviceTypes.map((st) => (
                      <span key={st} className="badge badge-navy">{formatServiceType(st)}</span>
                    ))
                  : (m.supportedCategories || []).map((cat) => (
                      <span key={cat} className="badge badge-navy">{formatCategory(cat)}</span>
                    ))}
              </div>

              <div className="text-sm text-muted">
                <div><strong>Specialization:</strong> {m.specialization}</div>
                <div><strong>Experience:</strong> {m.experienceYears} years</div>
                <div className="flex items-center gap-2 mt-2 text-xs">
                  <MapPin size={13} />
                  {m.workshopAddress}, {m.city}
                </div>
                <div className="text-xs mt-2">Applied: {formatDate(m.createdAt)}</div>
              </div>

              {m.bio && <p className="text-xs text-muted">{m.bio}</p>}

              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => { setRemarks(''); setTarget({ mechanic: m, status: 'APPROVED' }); }}
                >
                  <CheckCircle2 size={14} />
                  Approve
                </button>
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => { setRemarks(''); setTarget({ mechanic: m, status: 'REJECTED' }); }}
                >
                  <XCircle size={14} />
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(target)}
        title={target?.status === 'APPROVED' ? 'Approve Mechanic Account?' : 'Reject Mechanic Registration?'}
        message={
          target
            ? `${target.status === 'APPROVED' ? 'Approve' : 'Reject'} ${target.mechanic.fullName} (${target.mechanic.email || target.mechanic.phone})?`
            : ''
        }
        confirmLabel={target?.status === 'APPROVED' ? 'Confirm Approval' : 'Confirm Rejection'}
        confirmVariant={target?.status === 'APPROVED' ? 'btn-success' : 'btn-danger'}
        loading={saving}
        onConfirm={handleConfirm}
        onCancel={() => setTarget(null)}
      >
        <div className="form-group">
          <label className="form-label">Admin Remarks (Optional)</label>
          <input
            type="text"
            className="form-input"
            placeholder={
              target?.status === 'APPROVED'
                ? 'e.g. Profile verified.'
                : 'e.g. Incomplete workshop address details.'
            }
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>
      </ConfirmModal>
    </div>
  );
}
