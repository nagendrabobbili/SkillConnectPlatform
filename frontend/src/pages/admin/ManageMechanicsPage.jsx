import { useCallback, useEffect, useState } from 'react';
import { Wrench } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatCategory, getApiErrorMessage } from '../../services/formatUtils';
import { formatServiceType } from '../../services/serviceCategories';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';

const TABS = ['', 'APPROVED', 'PENDING_APPROVAL', 'REJECTED', 'SUSPENDED'];

export default function ManageMechanicsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [target, setTarget] = useState(null); // { mechanic, status }
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMechanics = useCallback(async (status) => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getMechanics(status);
      setMechanics(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load mechanics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMechanics(statusFilter);
  }, [statusFilter, loadMechanics]);

  async function handleConfirm() {
    if (!target) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await adminService.updateMechanicApproval(target.mechanic.id, target.status, remarks);
      setSuccess(`Updated ${target.mechanic.fullName} to ${target.status.replace('_', ' ')}.`);
      setTarget(null);
      setRemarks('');
      loadMechanics(statusFilter);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update mechanic account.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Mechanics</h1>
          <p className="page-subtitle">View all registered mechanics, approve accounts, suspend, or reactivate.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {TABS.map((status) => (
          <button
            key={status || 'ALL'}
            type="button"
            className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(status)}
          >
            {status ? status.replace('_', ' ') : 'All Mechanics'}
          </button>
        ))}
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {loading ? (
        <Loader text="Loading mechanics..." />
      ) : mechanics.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No mechanics found"
          description="No mechanic accounts match the selected filter."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mechanic</th>
                <th>Categories</th>
                <th>City</th>
                <th>Experience</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mechanics.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="font-semibold">{m.fullName}</div>
                    <div className="text-xs text-muted">{m.email ? `${m.email} · ` : ''}{m.phone}</div>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {m.serviceTypes?.length
                        ? m.serviceTypes.map((st) => (
                            <span key={st} className="badge badge-navy">{formatServiceType(st)}</span>
                          ))
                        : (m.supportedCategories || []).map((c) => (
                            <span key={c} className="badge badge-navy">{formatCategory(c)}</span>
                          ))}
                    </div>
                  </td>
                  <td>{m.city}</td>
                  <td>{m.experienceYears} yrs</td>
                  <td>{m.totalReviews > 0 ? `${m.averageRating} (${m.totalReviews})` : 'New'}</td>
                  <td><StatusBadge status={m.approvalStatus} /></td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {m.approvalStatus !== 'APPROVED' && (
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => { setRemarks(''); setTarget({ mechanic: m, status: 'APPROVED' }); }}
                        >
                          {m.approvalStatus === 'SUSPENDED' ? 'Reactivate' : 'Approve'}
                        </button>
                      )}
                      {m.approvalStatus === 'PENDING_APPROVAL' && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => { setRemarks(''); setTarget({ mechanic: m, status: 'REJECTED' }); }}
                        >
                          Reject
                        </button>
                      )}
                      {m.approvalStatus === 'APPROVED' && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => { setRemarks(''); setTarget({ mechanic: m, status: 'SUSPENDED' }); }}
                        >
                          Suspend
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(target)}
        title={`Set Status to ${target?.status?.replace('_', ' ')}?`}
        message={target ? `Update ${target.mechanic.fullName}'s account status?` : ''}
        confirmLabel="Confirm Update"
        confirmVariant={target?.status === 'APPROVED' ? 'btn-success' : 'btn-danger'}
        loading={saving}
        onConfirm={handleConfirm}
        onCancel={() => setTarget(null)}
      >
        <div className="form-group">
          <label className="form-label">Remarks (Optional)</label>
          <input
            type="text"
            className="form-input"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Reason for status change"
          />
        </div>
      </ConfirmModal>
    </div>
  );
}
