import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Car, CheckCircle2, MapPin, Phone, Play, User, X } from 'lucide-react';
import { mechanicService } from '../../services/mechanicService';
import {
  formatCategory,
  formatDate,
  formatDateTime,
  formatServiceMode,
  getApiErrorMessage,
} from '../../services/formatUtils';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import BackButton from '../../components/BackButton';
import Breadcrumbs from '../../components/Breadcrumbs';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import BookingTimeline from '../../components/BookingTimeline';
import MapView from '../../components/MapView';
import LiveRefreshButton from '../../components/LiveRefreshButton';

export default function JobDetailsPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadJob = useCallback(async ({ silent = false } = {}) => {
    try {
      const data = await mechanicService.getBookingById(id);
      setJob(data);
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load job details.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  useAutoRefresh(() => loadJob({ silent: true }), 12000);

  async function handleStatusChange(nextStatus) {
    setUpdating(true);
    setError('');
    setSuccess('');
    try {
      const updated = await mechanicService.updateBookingStatus(id, nextStatus, note);
      setJob(updated);
      setNote('');
      setSuccess(`Job status updated to ${nextStatus.replace('_', ' ')}.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update job status.'));
    } finally {
      setUpdating(false);
    }
  }

  if (loading) return <Loader text="Loading job details..." />;
  if (!job) {
    return (
      <div>
        <BackButton to="/mechanic/jobs" label="Back to My Jobs" />
        <AlertBanner type="error" message={error || 'Job not found.'} />
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/mechanic/dashboard' },
          { label: job.status === 'PENDING' ? 'Service Requests' : 'My Jobs', to: job.status === 'PENDING' ? '/mechanic/requests' : '/mechanic/jobs' },
          { label: job.bookingReference },
        ]}
      />
      <BackButton to={job.status === 'PENDING' ? '/mechanic/requests' : '/mechanic/jobs'} label="Back" />

      <div className="page-header">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">Job {job.bookingReference}</h1>
            <StatusBadge status={job.status} />
          </div>
          <p className="page-subtitle">Requested on {formatDateTime(job.createdAt)}</p>
        </div>
        <LiveRefreshButton onRefresh={() => loadJob({ silent: true })} />
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      <div className="card">
        <h2 className="card-title">Job Lifecycle</h2>
        <BookingTimeline status={job.status} />
        {job.statusNote && (
          <p className="text-sm text-muted mt-2"><strong>Latest Note:</strong> {job.statusNote}</p>
        )}

        {(job.status === 'PENDING' || job.status === 'ACCEPTED' || job.status === 'IN_PROGRESS') && (
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
            <div className="form-group mb-4" style={{ maxWidth: 520 }}>
              <label htmlFor="job-note" className="form-label">Status Update Note (Optional)</label>
              <input
                id="job-note"
                type="text"
                className="form-input"
                placeholder="Add a brief update for the customer"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {job.status === 'PENDING' && (
                <>
                  <button
                    type="button"
                    className="btn btn-success"
                    disabled={updating}
                    onClick={() => handleStatusChange('ACCEPTED')}
                  >
                    <CheckCircle2 size={16} />
                    Accept Request
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    disabled={updating}
                    onClick={() => handleStatusChange('REJECTED')}
                  >
                    <X size={16} />
                    Reject Request
                  </button>
                </>
              )}
              {job.status === 'ACCEPTED' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={updating}
                  onClick={() => handleStatusChange('IN_PROGRESS')}
                >
                  <Play size={16} />
                  Start Service (Mark In Progress)
                </button>
              )}
              {job.status === 'IN_PROGRESS' && (
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={updating}
                  onClick={() => handleStatusChange('COMPLETED')}
                >
                  <CheckCircle2 size={16} />
                  Mark Service as Completed
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="form-grid mt-6" style={{ gap: '1.5rem' }}>
        <div className="card">
          <h2 className="card-title">Customer Details</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: '0.75rem' }}>
            <div className="flex items-center gap-2 text-sm">
              <User size={16} color="#667085" />
              <span><strong>{job.customerName}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Phone size={16} color="#667085" />
              <span>{job.customerPhone}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin size={16} color="#667085" />
              <span>{job.serviceAddress}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Vehicle &amp; Issue</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: '0.75rem' }}>
            <div className="flex items-center gap-2 text-sm">
              <Car size={16} color="#667085" />
              <span>
                {job.vehicleBrand ? (
                  <><strong>{job.vehicleBrand} {job.vehicleModel}</strong> ({job.vehicleRegistrationNumber}) · {formatCategory(job.vehicleCategory)}</>
                ) : (
                  <strong>{job.serviceTypeLabel || 'Home / On-Site Service'}</strong>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar size={16} color="#667085" />
              <span>{formatDate(job.scheduledDate)} at {job.scheduledTime?.slice(0, 5)} · {formatServiceMode(job.serviceMode)}</span>
            </div>
            <div className="mt-2">
              <div className="text-xs font-semibold text-muted" style={{ textTransform: 'uppercase' }}>Problem Description</div>
              <p className="text-sm mt-2">{job.problemDescription}</p>
            </div>
          </div>
        </div>
      </div>

      {job.serviceLatitude != null && job.serviceLongitude != null && (
        <div className="card mt-6">
          <h2 className="card-title">Service Location Map</h2>
          <MapView
            height={280}
            zoom={14}
            markers={[
              {
                id: job.id,
                lat: job.serviceLatitude,
                lng: job.serviceLongitude,
                title: `${job.serviceMode === 'HOME_SERVICE' ? 'Customer Location' : 'Workshop'}`,
                subtitle: job.serviceAddress,
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}
