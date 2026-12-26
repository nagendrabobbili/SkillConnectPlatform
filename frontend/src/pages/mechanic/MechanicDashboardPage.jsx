import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, ClipboardList, Power, Star, Wrench } from 'lucide-react';
import { mechanicService } from '../../services/mechanicService';
import { getApiErrorMessage } from '../../services/formatUtils';
import { useAuth } from '../../hooks/useAuth';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import LiveRefreshButton from '../../components/LiveRefreshButton';

export default function MechanicDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    try {
      const data = await mechanicService.getDashboard();
      setStats(data);
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load mechanic dashboard.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useAutoRefresh(() => loadDashboard({ silent: true }), 12000);

  async function handleToggleAvailability() {
    if (!stats) return;
    setToggling(true);
    setError('');
    setSuccess('');
    try {
      const updated = await mechanicService.updateAvailability(!stats.available);
      setStats((prev) => ({ ...prev, available: updated.available }));
      setSuccess(
        updated.available
          ? 'You are now marked as Available and can receive new booking requests.'
          : 'You are now marked as Unavailable. Customers cannot book you until you turn availability back on.'
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update availability.'));
    } finally {
      setToggling(false);
    }
  }

  if (loading) return <Loader text="Loading mechanic dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">Welcome, {user?.fullName?.split(' ')[0] || 'Mechanic'}</h1>
            {stats && <StatusBadge status={stats.approvalStatus} />}
          </div>
          <p className="page-subtitle">
            Manage incoming service requests, update job progress, and control your availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <LiveRefreshButton onRefresh={() => loadDashboard({ silent: true })} />
          <button
            type="button"
            className={`btn ${stats?.available ? 'btn-secondary' : 'btn-success'}`}
            onClick={handleToggleAvailability}
            disabled={toggling}
          >
            <Power size={16} />
            <span>{stats?.available ? 'Set as Unavailable' : 'Set as Available'}</span>
          </button>
          <Link to="/mechanic/requests" className="btn btn-accent">
            <ClipboardList size={16} />
            View Service Requests
          </Link>
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {stats && stats.approvalStatus !== 'APPROVED' && (
        <AlertBanner
          type="warning"
          message={`Your account status is ${stats.approvalStatus}. ${stats.adminRemarks || 'Please contact the administrator for more details.'}`}
        />
      )}

      <div className="card card-compact mb-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <StatusBadge
              status={stats?.available ? 'AVAILABLE' : 'UNAVAILABLE'}
              label={stats?.available ? 'Available for Bookings' : 'Currently Unavailable'}
            />
            <span className="text-sm text-muted">
              {stats?.available
                ? 'Customers can discover your profile and send booking requests.'
                : 'New bookings are paused while you are marked unavailable.'}
            </span>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-top">
            <span>Pending Requests</span>
            <ClipboardList size={18} color="#b54708" />
          </div>
          <div className="stat-value">{stats?.pendingRequests ?? 0}</div>
          <div className="stat-note">Waiting for your response</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Accepted / Active</span>
            <Wrench size={18} color="#175cd3" />
          </div>
          <div className="stat-value">{(stats?.acceptedJobs ?? 0) + (stats?.inProgressJobs ?? 0)}</div>
          <div className="stat-note">{stats?.inProgressJobs ?? 0} currently in progress</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Completed Jobs</span>
            <CheckCircle2 size={18} color="#16845b" />
          </div>
          <div className="stat-value">{stats?.completedJobs ?? 0}</div>
          <div className="stat-note">Finished services</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Average Rating</span>
            <Star size={18} color="#e87524" />
          </div>
          <div className="stat-value">
            {stats?.totalReviews > 0 ? stats.averageRating : '—'}
          </div>
          <div className="stat-note">{stats?.totalReviews ?? 0} customer review(s)</div>
        </div>
      </div>

      <div className="form-grid" style={{ gap: '1.25rem' }}>
        <div className="card">
          <h2 className="card-title">Incoming Service Requests</h2>
          <p className="text-sm text-muted mb-4">
            Review vehicle category, problem description, and location before accepting or rejecting.
          </p>
          <Link to="/mechanic/requests" className="btn btn-primary">
            <ClipboardList size={16} />
            Open Service Requests ({stats?.pendingRequests ?? 0})
          </Link>
        </div>

        <div className="card">
          <h2 className="card-title">Assigned Jobs</h2>
          <p className="text-sm text-muted mb-4">
            Move accepted jobs to In Progress and mark them Completed once service is finished.
          </p>
          <Link to="/mechanic/jobs" className="btn btn-secondary">
            <Briefcase size={16} />
            Open My Jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
