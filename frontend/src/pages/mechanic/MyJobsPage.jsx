import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { mechanicService } from '../../services/mechanicService';
import { formatCategory, formatDate, formatServiceMode, getApiErrorMessage } from '../../services/formatUtils';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import LiveRefreshButton from '../../components/LiveRefreshButton';

const JOB_TABS = ['', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function MyJobsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = useCallback(async (status, { silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const data = await mechanicService.getJobs(status);
      setJobs(data);
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load assigned jobs.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs(statusFilter);
  }, [statusFilter, loadJobs]);

  useAutoRefresh(() => loadJobs(statusFilter, { silent: true }), 12000);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Jobs</h1>
          <p className="page-subtitle">
            View accepted jobs, update service progress to In Progress, and mark jobs Completed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LiveRefreshButton onRefresh={() => loadJobs(statusFilter, { silent: true })} />
          <Link to="/mechanic/requests" className="btn btn-secondary">
            Pending Requests
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {JOB_TABS.map((status) => (
          <button
            key={status || 'ALL'}
            type="button"
            className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(status)}
          >
            {status ? status.replace('_', ' ') : 'All Jobs'}
          </button>
        ))}
      </div>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <Loader text="Loading your jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs found"
          description="Accepted service requests and completed jobs will appear here."
          action={
            <Link to="/mechanic/requests" className="btn btn-primary">
              Check Service Requests
            </Link>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking Ref</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Mode</th>
                <th>Scheduled</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="font-semibold">{job.bookingReference}</td>
                  <td>
                    <div>{job.customerName}</div>
                    <div className="text-xs text-muted">{job.customerPhone}</div>
                  </td>
                  <td>
                    {job.vehicleBrand ? (
                      <>
                        <div>{job.vehicleBrand} {job.vehicleModel}</div>
                        <div className="text-xs text-muted">{formatCategory(job.vehicleCategory)} · {job.vehicleRegistrationNumber}</div>
                      </>
                    ) : (
                      <div>{job.serviceTypeLabel || 'Local Service'}</div>
                    )}
                  </td>
                  <td>{formatServiceMode(job.serviceMode)}</td>
                  <td>
                    <div>{formatDate(job.scheduledDate)}</div>
                    <div className="text-xs text-muted">{job.scheduledTime?.slice(0, 5)}</div>
                  </td>
                  <td><StatusBadge status={job.status} /></td>
                  <td>
                    <Link to={`/mechanic/jobs/${job.id}`} className="btn btn-secondary btn-sm">
                      View Job Details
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
