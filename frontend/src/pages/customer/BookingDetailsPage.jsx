import { useCallback, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Calendar, Car, MapPin, Phone, Star, User, XCircle } from 'lucide-react';
import { customerService } from '../../services/customerService';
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
import ConfirmModal from '../../components/ConfirmModal';
import StarRating from '../../components/StarRating';
import LiveRefreshButton from '../../components/LiveRefreshButton';

export default function BookingDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const justCreated = searchParams.get('created') === '1';

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(
    justCreated ? 'Booking confirmed! Share or keep your booking reference for tracking.' : ''
  );

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadBooking = useCallback(async ({ silent = false } = {}) => {
    try {
      const data = await customerService.getBookingById(id);
      setBooking(data);
    } catch (err) {
      if (!silent) setError(getApiErrorMessage(err, 'Unable to load booking details.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  useAutoRefresh(() => loadBooking({ silent: true }), 12000);

  async function handleCancelBooking() {
    setCancelling(true);
    setError('');
    setSuccess('');
    try {
      const updated = await customerService.cancelBooking(id, cancelReason);
      setBooking(updated);
      setShowCancelModal(false);
      setSuccess('Your booking has been cancelled.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel this booking.'));
    } finally {
      setCancelling(false);
    }
  }

  async function handleReviewSubmit(event) {
    event.preventDefault();
    setSubmittingReview(true);
    setError('');
    setSuccess('');
    try {
      const review = await customerService.submitReview(id, { rating, comment });
      setBooking((prev) => ({ ...prev, review }));
      setSuccess('Thank you! Your review has been submitted.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to submit review.'));
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading) return <Loader text="Loading booking details..." />;
  if (!booking) {
    return (
      <div>
        <BackButton to="/customer/bookings" label="Back to My Bookings" />
        <AlertBanner type="error" message={error || 'Booking not found.'} />
      </div>
    );
  }

  const canCancel = booking.status === 'PENDING' || booking.status === 'ACCEPTED';
  const canReview = booking.status === 'COMPLETED' && !booking.review;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/customer/dashboard' },
          { label: 'My Bookings', to: '/customer/bookings' },
          { label: booking.bookingReference },
        ]}
      />
      <BackButton to="/customer/bookings" label="Back to My Bookings" />

      <div className="page-header">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">Booking {booking.bookingReference}</h1>
            <StatusBadge status={booking.status} />
          </div>
          <p className="page-subtitle">Created on {formatDateTime(booking.createdAt)}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <LiveRefreshButton onRefresh={() => loadBooking({ silent: true })} />
          {canCancel && (
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => setShowCancelModal(true)}
            >
              <XCircle size={16} />
              Cancel Booking
            </button>
          )}
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      <div className="card">
        <h2 className="card-title">Booking Status Tracking</h2>
        <BookingTimeline status={booking.status} />
        {booking.statusNote && (
          <p className="text-sm text-muted mt-2">
            <strong>Status Note:</strong> {booking.statusNote}
          </p>
        )}
      </div>

      <div className="form-grid mt-6" style={{ gap: '1.5rem' }}>
        <div className="card">
          <h2 className="card-title">Vehicle &amp; Service Details</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: '0.75rem' }}>
            <div className="flex items-center gap-2 text-sm">
              <Car size={16} color="#667085" />
              <span>
                {booking.vehicleBrand ? (
                  <><strong>{booking.vehicleBrand} {booking.vehicleModel}</strong> ({booking.vehicleRegistrationNumber}) · {formatCategory(booking.vehicleCategory)}</>
                ) : (
                  <strong>{booking.serviceTypeLabel || 'Home / On-Site Service'}</strong>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar size={16} color="#667085" />
              <span>{formatDate(booking.scheduledDate)} at {booking.scheduledTime?.slice(0, 5)} · {formatServiceMode(booking.serviceMode)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin size={16} color="#667085" />
              <span>{booking.serviceAddress}</span>
            </div>
            <div className="mt-2">
              <div className="text-xs font-semibold text-muted" style={{ textTransform: 'uppercase' }}>Problem Description</div>
              <p className="text-sm mt-2">{booking.problemDescription}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Assigned Mechanic</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: '0.75rem' }}>
            <div className="flex items-center gap-2 text-sm">
              <User size={16} color="#667085" />
              <span><strong>{booking.mechanicName}</strong> {booking.workshopName ? `— ${booking.workshopName}` : ''}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Phone size={16} color="#667085" />
              <span>{booking.mechanicPhone}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin size={16} color="#667085" />
              <span>{booking.workshopAddress}, {booking.mechanicCity}</span>
            </div>
          </div>
        </div>
      </div>

      {booking.review && (
        <div className="card mt-6">
          <h2 className="card-title">Your Review</h2>
          <div className="flex items-center gap-3">
            <StarRating value={booking.review.rating} />
            <span className="text-xs text-muted">{formatDate(booking.review.createdAt)}</span>
          </div>
          {booking.review.comment && <p className="text-sm text-muted mt-2">{booking.review.comment}</p>}
        </div>
      )}

      {canReview && (
        <div className="card mt-6">
          <h2 className="card-title">Rate &amp; Review Your Experience</h2>
          <p className="text-sm text-muted mb-4">
            Your service is completed. Share honest feedback to help other vehicle owners.
          </p>
          <form onSubmit={handleReviewSubmit} className="flex" style={{ flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <span className="form-label">Rating</span>
              <StarRating value={rating} onChange={setRating} size={24} />
            </div>
            <div className="form-group">
              <label htmlFor="review-comment" className="form-label">Comment (Optional)</label>
              <textarea
                id="review-comment"
                className="form-textarea"
                placeholder="Share how the service went, punctuality, and quality of repair."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            <div>
              <button type="submit" className="btn btn-accent" disabled={submittingReview}>
                <Star size={16} />
                <span>{submittingReview ? 'Saving Review...' : 'Save Review'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={showCancelModal}
        title="Cancel this booking?"
        message={`Are you sure you want to cancel booking ${booking.bookingReference}?`}
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Booking"
        loading={cancelling}
        onConfirm={handleCancelBooking}
        onCancel={() => setShowCancelModal(false)}
      >
        <div className="form-group">
          <label htmlFor="cancel-reason" className="form-label">Reason (Optional)</label>
          <input
            id="cancel-reason"
            type="text"
            className="form-input"
            placeholder="e.g. Change of schedule"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
        </div>
      </ConfirmModal>
    </div>
  );
}
