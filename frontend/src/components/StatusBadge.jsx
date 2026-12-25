import { formatStatusLabel } from '../services/formatUtils';

const STATUS_CLASS_MAP = {
  PENDING: 'badge-warning',
  ACCEPTED: 'badge-info',
  IN_PROGRESS: 'badge-navy',
  COMPLETED: 'badge-success',
  REJECTED: 'badge-danger',
  CANCELLED: 'badge-neutral',
  PENDING_APPROVAL: 'badge-warning',
  APPROVED: 'badge-success',
  SUSPENDED: 'badge-danger',
  ACTIVE: 'badge-success',
  INACTIVE: 'badge-danger',
  AVAILABLE: 'badge-success',
  UNAVAILABLE: 'badge-neutral',
};

export default function StatusBadge({ status, label }) {
  const cls = STATUS_CLASS_MAP[status] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{label || formatStatusLabel(status)}</span>;
}
