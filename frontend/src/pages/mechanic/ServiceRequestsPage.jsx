import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ClipboardList, MapPin, X } from 'lucide-react';
import { mechanicService } from '../../services/mechanicService';
import { formatCategory, formatDate, formatServiceMode, getApiErrorMessage } from '../../services/formatUtils';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';
import LiveRefreshButton from '../../components/LiveRefreshButton';

export default function ServiceRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionTarget, setActionTarget] = useState(null); // { booking, status: 'ACCEPTED' | 'REJECTED' }
  const [note, setNote] = useState('');
  const [processing, setProcessing] = useState(false);

  const loadRequests = useCallback(async ({ silent = false } = {}) => {
    try {
      const data = await mechanicService.getServiceRequests();
      setRequests(data);
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load service requests.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useAutoRefresh(() => loadRequests({ silent: true }), 12000);

  async function handleConfirmDecision() {
    if (!actionTarget) return;
    setProcessing(true);
    setError('');
    setSuccess('');
    try {
      await mechanicService.updateBookingStatus(
        actionTarget.booking.id,
        actionTarget.status,
        note
      );
      setRequests((prev) => prev.filter((r) => r.id !== actionTarget.booking.id));
      setSuccess(
        actionTarget.status === 'ACCEPTED'
          ? `Request ${actionTarget.booking.bookingReference} accepted! It is now in My Jobs.`
          : `Request ${actionTarget.booking.bookingReference} rejected.`
      );
      setActionTarget(null);
      setNote('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update request status.'));
    } finally {
      setProcessing(false);
    }
  }

  if (loading) return <Loader text="Loading incoming requests..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Requests</h1>
          <p className="page-subtitle">
            Pending bookings waiting for your confirmation. Accept requests you can fulfill.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LiveRefreshButton onRefresh={() => loadRequests({ silent: true })} />
          <Link to="/mechanic/jobs" className="btn btn-secondary">
            Go to My Jobs
          </Link>
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {requests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No pending service requests"
          description="New customer booking requests assigned to you will appear here."
          action={
            <Link to="/mechanic/jobs" className="btn btn-primary">
              View My Jobs
            </Link>
          }
        />
      ) : (
        <div className="cards-grid">
          {requests.map((req) => (
            <article key={req.id} className="mechanic-card">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">{req.bookingReference}</span>
                <span className="badge badge-navy">{req.serviceTypeLabel || formatCategory(req.vehicleCategory)}</span>
              </div>

              <div>
                <h3>{req.vehicleBrand ? `${req.vehicleBrand} ${req.vehicleModel}` : (req.serviceTypeLabel || 'Service Request')}</h3>
                <p className="text-xs text-muted">
                  {req.vehicleRegistrationNumber ? `${req.vehicleRegistrationNumber} · ` : ''}Customer: {req.customerName} ({req.customerPhone})
                </p>
              </div>

              <p className="text-sm text-muted">{req.problemDescription}</p>

              <div className="text-xs text-muted flex" style={{ flexDirection: 'column', gap: '0.25rem' }}>
                <span><strong>Mode:</strong> {formatServiceMode(req.serviceMode)}</span>
                <span><strong>Schedule:</strong> {formatDate(req.scheduledDate)} at {req.scheduledTime?.slice(0, 5)}</span>
                <span className="flex items-center gap-2"><MapPin size={13} />{req.serviceAddress}</span>
              </div>

              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => { setNote(''); setActionTarget({ booking: req, status: 'ACCEPTED' }); }}
                >
                  <Check size={14} />
                  Accept
                </button>
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => { setNote(''); setActionTarget({ booking: req, status: 'REJECTED' }); }}
                >
                  <X size={14} />
                  Reject
                </button>
                <Link to={`/mechanic/jobs/${req.id}`} className="btn btn-secondary btn-sm">
                  Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(actionTarget)}
        title={actionTarget?.status === 'ACCEPTED' ? 'Accept Service Request?' : 'Reject Service Request?'}
        message={
          actionTarget
            ? `${actionTarget.status === 'ACCEPTED' ? 'Accept' : 'Reject'} booking ${actionTarget.booking.bookingReference} from ${actionTarget.booking.customerName}?`
            : ''
        }
        confirmLabel={actionTarget?.status === 'ACCEPTED' ? 'Accept Request' : 'Reject Request'}
        confirmVariant={actionTarget?.status === 'ACCEPTED' ? 'btn-success' : 'btn-danger'}
        loading={processing}
        onConfirm={handleConfirmDecision}
        onCancel={() => setActionTarget(null)}
      >
        <div className="form-group">
          <label className="form-label">Note for Customer (Optional)</label>
          <input
            type="text"
            className="form-input"
            placeholder={
              actionTarget?.status === 'ACCEPTED'
                ? 'e.g. I will reach on time with required tools.'
                : 'e.g. Fully booked at this time slot.'
            }
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </ConfirmModal>
    </div>
  );
}
