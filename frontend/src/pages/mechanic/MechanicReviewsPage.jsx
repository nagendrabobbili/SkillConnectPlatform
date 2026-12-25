import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { mechanicService } from '../../services/mechanicService';
import { formatDate, getApiErrorMessage } from '../../services/formatUtils';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import EmptyState from '../../components/EmptyState';
import StarRating from '../../components/StarRating';

export default function MechanicReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await mechanicService.getReviews();
        if (active) setReviews(data);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Unable to load reviews.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  if (loading) return <Loader text="Loading customer reviews..." />;

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Reviews</h1>
          <p className="page-subtitle">
            {avgRating
              ? `Average rating ${avgRating} out of 5 across ${reviews.length} review(s).`
              : 'Customer ratings and feedback for your completed services.'}
          </p>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No customer reviews yet"
          description="Once customers rate their completed bookings, their feedback will appear here."
        />
      ) : (
        <div className="cards-grid">
          {reviews.map((review) => (
            <article key={review.id} className="mechanic-card">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-semibold text-sm">{review.customerName}</span>
                <span className="text-xs text-muted">{formatDate(review.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <StarRating value={review.rating} size={16} />
                <span className="text-xs text-muted">Ref: {review.bookingReference}</span>
              </div>
              {review.comment ? (
                <p className="text-sm text-muted">{review.comment}</p>
              ) : (
                <p className="text-xs text-muted">No written comment provided.</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
