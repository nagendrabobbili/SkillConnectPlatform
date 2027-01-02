import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Car, CheckCircle2, Clock, Plus, Search, Wrench } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { formatDate, formatServiceMode, getApiErrorMessage } from '../../services/formatUtils';
import { useAuth } from '../../hooks/useAuth';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import LiveRefreshButton from '../../components/LiveRefreshButton';

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    try {
      const [dash, list] = await Promise.all([
        customerService.getDashboard(),
        customerService.getBookings(),
      ]);
      setStats(dash);
      setBookings(list.slice(0, 5));
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load dashboard data.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useAutoRefresh(() => loadDashboard({ silent: true }), 12000);

  if (loading) return <Loader text="Loading your dashboard..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.fullName?.split(' ')[0] || 'Customer'}</h1>
          <p className="page-subtitle">
            Find verified mechanics for your vehicle, book home or workshop service, and track progress.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LiveRefreshButton onRefresh={() => loadDashboard({ silent: true })} />
          <Link to="/customer/vehicles" className="btn btn-secondary">
            <Plus size={16} />
            Manage Vehicles
          </Link>
          <Link to="/customer/vehicles/select" className="btn btn-accent">
            <Search size={16} />
            Find a Mechanic
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      <div className="card card-compact mb-6" style={{ background: 'var(--color-accent-soft)', borderColor: '#f7cfb0' }}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="card-title" style={{ marginBottom: 2 }}>Need help fast? Speak or describe your problem</h2>
            <p className="text-sm text-muted">
              Our Smart AI Service Finder supports voice input (English, Telugu, Hindi &amp; more), checks nearby GPS distance, and matches professionals with spare parts in stock.
            </p>
          </div>
          <Link to="/customer/assistant" className="btn btn-accent">
            Open AI Service Finder
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-top">
            <span>Total Bookings</span>
            <CalendarCheck size={18} />
          </div>
          <div className="stat-value">{stats?.totalBookings ?? 0}</div>
          <div className="stat-note">All-time service requests</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Pending Requests</span>
            <Clock size={18} color="#b54708" />
          </div>
          <div className="stat-value">{stats?.pendingBookings ?? 0}</div>
          <div className="stat-note">Awaiting mechanic acceptance</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Active Services</span>
            <Wrench size={18} color="#175cd3" />
          </div>
          <div className="stat-value">{stats?.activeBookings ?? 0}</div>
          <div className="stat-note">Accepted or in progress</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Completed / Vehicles</span>
            <CheckCircle2 size={18} color="#16845b" />
          </div>
          <div className="stat-value">{stats?.completedBookings ?? 0}</div>
          <div className="stat-note">{stats?.totalVehicles ?? 0} saved vehicle(s)</div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <h2 className="card-title" style={{ marginBottom: 2 }}>Recent Bookings</h2>
            <p className="text-xs text-muted">Latest service requests across your vehicles</p>
          </div>
          {bookings.length > 0 && (
            <Link to="/customer/bookings" className="btn btn-secondary btn-sm">
              View All Bookings
            </Link>
          )}
        </div>

        {bookings.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No bookings yet"
            description="Select your vehicle category to discover verified mechanics and book your first service."
            action={
              <Link to="/customer/vehicles/select" className="btn btn-accent">
                Find Mechanics
              </Link>
            }
          />
        ) : (
          <div className="table-wrap" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Vehicle</th>
                  <th>Mechanic</th>
                  <th>Service Mode</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="font-semibold">{b.bookingReference}</td>
                    <td>{b.vehicleBrand ? `${b.vehicleBrand} ${b.vehicleModel}` : (b.serviceTypeLabel || 'Home Service')}</td>
                    <td>{b.mechanicName}</td>
                    <td>{formatServiceMode(b.serviceMode)}</td>
                    <td>{formatDate(b.scheduledDate)}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>
                      <Link to={`/customer/bookings/${b.id}`} className="btn btn-secondary btn-sm">
                        Track Booking
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
