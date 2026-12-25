import { useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatDate, getApiErrorMessage } from '../../services/formatUtils';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import EmptyState from '../../components/EmptyState';
import StarRating from '../../components/StarRating';
import ConfirmModal from '../../components/ConfirmModal';

export default function ManageReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadReviews() {
    try {
      const data = await adminService.getReviews();
      setReviews(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load reviews.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setSuccess('');
    try {
      await adminService.deleteReview(deleteTarget.id);
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setSuccess('Review removed and mechanic rating recalculated.');
      setDeleteTarget(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete review.'));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <Loader text="Loading reviews..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Reviews</h1>
          <p className="page-subtitle">Review customer feedback and remove inappropriate entries if needed.</p>
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews submitted yet"
          description="Customer ratings and comments on completed bookings will appear here."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Customer</th>
                <th>Mechanic</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td className="font-semibold">{r.bookingReference}</td>
                  <td>{r.customerName}</td>
                  <td>{r.mechanicName}</td>
                  <td><StarRating value={r.rating} size={14} /></td>
                  <td style={{ maxWidth: 280 }}>{r.comment || <span className="text-muted">No comment</span>}</td>
                  <td>{formatDate(r.createdAt)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setDeleteTarget(r)}
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this review?"
        message="This removes the review permanently and recalculates the mechanic's average rating."
        confirmLabel="Delete Review"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
