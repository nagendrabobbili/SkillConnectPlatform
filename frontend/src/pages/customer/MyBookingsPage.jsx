import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Search } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { formatCategory, formatDate, formatServiceMode, getApiErrorMessage } from '../../services/formatUtils';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import LiveRefreshButton from '../../components/LiveRefreshButton';

const STATUS_TABS = ['', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function MyBookingsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = useCallback(async (status, { silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const data = await customerService.getBookings(status);
      setBookings(data);
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load bookings.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings(statusFilter);
  }, [statusFilter, loadBookings]);

  useAutoRefresh(() => loadBookings(statusFilter, { silent: true }), 12000);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">
            View all your service requests, track progress, cancel eligible bookings, or rate completed work.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LiveRefreshButton onRefresh={() => loadBookings(statusFilter, { silent: true })} />
          <Link to="/customer/vehicles/select" className="btn btn-accent">
            <Search size={16} />
            Book Another Service
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {STATUS_TABS.map((status) => (
          <button
            key={status || 'ALL'}
            type="button"
            className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(status)}
          >
            {status ? status.replace('_', ' ') : 'All Bookings'}
          </button>
        ))}
      </div>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <Loader text="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={statusFilter ? 'No bookings with this status' : 'You have no bookings yet'}
          description="Find an approved mechanic for your bike, scooter, car, or SUV to schedule your first service."
          action={
            <Link to="/customer/vehicles/select" className="btn btn-accent">
              Find Mechanics
            </Link>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking Ref</th>
                <th>Vehicle</th>
                <th>Mechanic</th>
                <th>Service Mode</th>
                <th>Scheduled</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="font-semibold">{b.bookingReference}</td>
                  <td>
                    {b.vehicleBrand ? (
                      <>
                        <div>{b.vehicleBrand} {b.vehicleModel}</div>
                        <div className="text-xs text-muted">{formatCategory(b.vehicleCategory)} · {b.vehicleRegistrationNumber}</div>
                      </>
                    ) : (
                      <div>{b.serviceTypeLabel || 'Local Service'}</div>
                    )}
                  </td>
                  <td>
                    <div>{b.mechanicName}</div>
                    <div className="text-xs text-muted">{b.mechanicCity}</div>
                  </td>
                  <td>{formatServiceMode(b.serviceMode)}</td>
                  <td>
                    <div>{formatDate(b.scheduledDate)}</div>
                    <div className="text-xs text-muted">{b.scheduledTime?.slice(0, 5)}</div>
                  </td>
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
  );
}
