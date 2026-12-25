import { useCallback, useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatDate, getApiErrorMessage } from '../../services/formatUtils';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function ManageCustomersPage() {
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCustomers = useCallback(async (query) => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getCustomers(query);
      setCustomers(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load customers.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers('');
  }, [loadCustomers]);

  async function handleToggleActive(customer) {
    setError('');
    setSuccess('');
    try {
      const updated = await adminService.updateCustomerStatus(customer.id, !customer.active);
      setCustomers((prev) => prev.map((c) => (c.id === customer.id ? updated : c)));
      setSuccess(`${updated.fullName} is now ${updated.active ? 'active' : 'suspended'}.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update customer status.'));
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Customers</h1>
          <p className="page-subtitle">Search registered customers and activate or suspend accounts.</p>
        </div>
      </div>

      <form
        className="filter-bar"
        style={{ gridTemplateColumns: '1fr auto' }}
        onSubmit={(e) => { e.preventDefault(); loadCustomers(search); }}
      >
        <input
          type="text"
          className="form-input"
          placeholder="Search by name, email, phone, or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          <Search size={16} />
          Search Customers
        </button>
      </form>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {loading ? (
        <Loader text="Loading customers..." />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers found"
          description="Try clearing your search term to view all registered customer accounts."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>City</th>
                <th>Bookings</th>
                <th>Joined</th>
                <th>Account</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="font-semibold">{c.fullName}</div>
                    <div className="text-xs text-muted">{c.email || 'No email provided'}</div>
                  </td>
                  <td>{c.phone}</td>
                  <td>{c.city || '—'}</td>
                  <td>{c.totalBookings}</td>
                  <td>{formatDate(c.createdAt)}</td>
                  <td><StatusBadge status={c.active ? 'ACTIVE' : 'INACTIVE'} label={c.active ? 'Active' : 'Suspended'} /></td>
                  <td>
                    <button
                      type="button"
                      className={`btn btn-sm ${c.active ? 'btn-danger-outline' : 'btn-success'}`}
                      onClick={() => handleToggleActive(c)}
                    >
                      {c.active ? 'Suspend' : 'Reactivate'}
                    </button>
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
