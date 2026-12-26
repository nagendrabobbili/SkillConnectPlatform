import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, ShieldCheck, Star, Users, Wrench } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { getApiErrorMessage } from '../../services/formatUtils';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import LiveRefreshButton from '../../components/LiveRefreshButton';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    try {
      const data = await adminService.getDashboard();
      setStats(data);
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load platform statistics.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useAutoRefresh(() => loadDashboard({ silent: true }), 12000);

  if (loading) return <Loader text="Loading admin dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Monitor platform activity, verify mechanic registrations, and manage accounts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LiveRefreshButton onRefresh={() => loadDashboard({ silent: true })} />
          <Link to="/admin/approvals" className="btn btn-accent">
            <ShieldCheck size={16} />
            Review Approvals ({stats?.pendingMechanics ?? 0})
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-top">
            <span>Pending Approvals</span>
            <ShieldCheck size={18} color="#b54708" />
          </div>
          <div className="stat-value">{stats?.pendingMechanics ?? 0}</div>
          <div className="stat-note">Mechanics awaiting review</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Approved Mechanics</span>
            <Wrench size={18} color="#16845b" />
          </div>
          <div className="stat-value">{stats?.approvedMechanics ?? 0}</div>
          <div className="stat-note">{stats?.totalMechanics ?? 0} total registered</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Registered Customers</span>
            <Users size={18} />
          </div>
          <div className="stat-value">{stats?.totalCustomers ?? 0}</div>
          <div className="stat-note">Customer accounts</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Total Bookings</span>
            <CalendarCheck size={18} color="#175cd3" />
          </div>
          <div className="stat-value">{stats?.totalBookings ?? 0}</div>
          <div className="stat-note">{stats?.activeBookings ?? 0} active · {stats?.completedBookings ?? 0} completed</div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-top">
            <span>Pending Bookings</span>
            <CalendarCheck size={18} color="#b54708" />
          </div>
          <div className="stat-value">{stats?.pendingBookings ?? 0}</div>
          <div className="stat-note">Awaiting mechanic response</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Completed Services</span>
            <CheckCircle2 size={18} color="#16845b" />
          </div>
          <div className="stat-value">{stats?.completedBookings ?? 0}</div>
          <div className="stat-note">Verified completions</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Rejected / Suspended</span>
            <Wrench size={18} color="#b42318" />
          </div>
          <div className="stat-value">{(stats?.rejectedMechanics ?? 0) + (stats?.suspendedMechanics ?? 0)}</div>
          <div className="stat-note">{stats?.rejectedMechanics ?? 0} rejected · {stats?.suspendedMechanics ?? 0} suspended</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Customer Reviews</span>
            <Star size={18} color="#e87524" />
          </div>
          <div className="stat-value">{stats?.totalReviews ?? 0}</div>
          <div className="stat-note">Feedback records</div>
        </div>
      </div>

      <div className="form-grid" style={{ gap: '1.25rem' }}>
        <div className="card">
          <h2 className="card-title">Mechanic Verification Queue</h2>
          <p className="text-sm text-muted mb-4">
            Inspect new mechanic registrations and approve or reject them before they can receive bookings.
          </p>
          <Link to="/admin/approvals" className="btn btn-primary">
            Open Approval Requests
          </Link>
        </div>

        <div className="card">
          <h2 className="card-title">Platform Oversight</h2>
          <p className="text-sm text-muted mb-4">
            Monitor all customer and mechanic accounts, service bookings, and customer reviews.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/bookings" className="btn btn-secondary btn-sm">View Bookings</Link>
            <Link to="/admin/customers" className="btn btn-secondary btn-sm">View Customers</Link>
            <Link to="/admin/mechanics" className="btn btn-secondary btn-sm">View Mechanics</Link>
            <Link to="/admin/reviews" className="btn btn-secondary btn-sm">View Reviews</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
