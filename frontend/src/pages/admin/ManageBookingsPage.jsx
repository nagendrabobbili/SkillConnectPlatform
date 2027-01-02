import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatCategory, formatDate, formatServiceMode, getApiErrorMessage } from '../../services/formatUtils';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import LiveRefreshButton from '../../components/LiveRefreshButton';

const STATUS_TABS = ['', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function ManageBookingsPage() {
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
      const data = await adminService.getBookings(status);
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
          <h1 className="page-title">Manage Bookings</h1>
          <p className="page-subtitle">Monitor all customer service bookings and their statuses across the platform.</p>
        </div>
        <LiveRefreshButton onRefresh={() => loadBookings(statusFilter, { silent: true })} />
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
          title="No bookings found"
          description="Bookings created by customers will appear here for monitoring."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Mechanic</th>
                <th>Vehicle</th>
                <th>Mode</th>
                <th>Scheduled</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="font-semibold">{b.bookingReference}</td>
                  <td>
                    <div>{b.customerName}</div>
                    <div className="text-xs text-muted">{b.customerPhone}</div>
                  </td>
                  <td>
                    <div>{b.mechanicName}</div>
                    <div className="text-xs text-muted">{b.mechanicCity}</div>
                  </td>
                  <td>
                    {b.vehicleBrand ? (
                      <>
                        <div>{b.vehicleBrand} {b.vehicleModel}</div>
                        <div className="text-xs text-muted">{formatCategory(b.vehicleCategory)}</div>
                      </>
                    ) : (
                      <div>{b.serviceTypeLabel || 'Local Service'}</div>
                    )}
                  </td>
                  <td>{formatServiceMode(b.serviceMode)}</td>
                  <td>{formatDate(b.scheduledDate)} {b.scheduledTime?.slice(0, 5)}</td>
                  <td><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
