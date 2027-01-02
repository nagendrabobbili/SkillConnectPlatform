import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Briefcase, CalendarPlus, MapPin, PackageCheck, Phone, Star } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { formatCategory, formatDate, getApiErrorMessage } from '../../services/formatUtils';
import { formatServiceType } from '../../services/serviceCategories';
import BackButton from '../../components/BackButton';
import Breadcrumbs from '../../components/Breadcrumbs';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import StarRating from '../../components/StarRating';
import MapView from '../../components/MapView';

export default function MechanicDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const serviceType = searchParams.get('serviceType') || '';

  const [mechanic, setMechanic] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [spareParts, setSpareParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [details, reviewList, partsList] = await Promise.all([
          customerService.getMechanicDetails(id),
          customerService.getMechanicReviews(id),
          customerService.getProviderSpareParts(id).catch(() => []),
        ]);
        if (active) {
          setMechanic(details);
          setReviews(reviewList);
          setSpareParts(partsList);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Service provider details could not be loaded.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [id]);

  if (loading) return <Loader text="Loading profile..." />;

  const backLink = serviceType
    ? `/customer/mechanics?serviceType=${serviceType}`
    : category
      ? `/customer/mechanics?category=${category}`
      : '/customer/mechanics';
  const bookQuery = serviceType
    ? `?serviceType=${serviceType}`
    : category
      ? `?category=${category}`
      : '';

  if (error || !mechanic) {
    return (
      <div>
        <BackButton to={backLink} label="Back to Mechanics" />
        <AlertBanner type="error" message={error || 'Mechanic not found.'} />
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/customer/dashboard' },
          { label: 'Find Mechanics', to: backLink },
          { label: mechanic.fullName },
        ]}
      />
      <BackButton to={backLink} label="Back to Mechanic Results" />

      <div className="card">
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="page-title">{mechanic.fullName}</h1>
              <StatusBadge
                status={mechanic.available ? 'AVAILABLE' : 'UNAVAILABLE'}
                label={mechanic.available ? 'Available for Bookings' : 'Currently Unavailable'}
              />
            </div>
            {mechanic.workshopName && (
              <p className="page-subtitle font-medium">{mechanic.workshopName}</p>
            )}
          </div>

          <Link
            to={`/customer/mechanics/${mechanic.id}/book${bookQuery}`}
            className="btn btn-accent btn-lg"
            style={{ pointerEvents: mechanic.available ? 'auto' : 'none', opacity: mechanic.available ? 1 : 0.5 }}
          >
            <CalendarPlus size={18} />
            Book Service
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {mechanic.serviceTypes?.length
            ? mechanic.serviceTypes.map((st) => (
                <span key={st} className="badge badge-navy">{formatServiceType(st)}</span>
              ))
            : (mechanic.supportedCategories || []).map((cat) => (
                <span key={cat} className="badge badge-navy">{formatCategory(cat)}</span>
              ))}
        </div>

        <div className="form-grid" style={{ gap: '1rem', marginTop: '1rem' }}>
          <div className="flex items-center gap-2 text-sm">
            <Briefcase size={16} color="#667085" />
            <span><strong>{mechanic.experienceYears} years</strong> experience · {mechanic.specialization}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} color="#667085" />
            <span>{mechanic.phone}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} color="#667085" />
            <span>{mechanic.workshopAddress}, {mechanic.city}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Star size={16} color="#e87524" fill={mechanic.totalReviews > 0 ? '#e87524' : 'none'} />
            <span>
              {mechanic.totalReviews > 0
                ? `${mechanic.averageRating} average rating (${mechanic.totalReviews} review${mechanic.totalReviews > 1 ? 's' : ''})`
                : 'No customer reviews yet'}
            </span>
          </div>
        </div>

        {mechanic.bio && (
          <div className="mt-6">
            <h2 className="card-title">About the Service Professional</h2>
            <p className="text-sm text-muted" style={{ whiteSpace: 'pre-line' }}>{mechanic.bio}</p>
          </div>
        )}
      </div>

      {spareParts.length > 0 && (
        <div className="card mt-6">
          <div className="flex items-center gap-2 mb-3">
            <PackageCheck size={20} color="#16845b" />
            <h2 className="card-title" style={{ marginBottom: 0 }}>In-Stock Spare Parts &amp; Materials ({spareParts.length})</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {spareParts.map((part) => (
              <span key={part.id} className="badge badge-success">
                {part.partName}{part.estimatedPrice != null ? ` (₹${part.estimatedPrice})` : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {mechanic.latitude != null && mechanic.longitude != null && (
        <div className="card mt-6">
          <h2 className="card-title">Workshop Location</h2>
          <MapView
            height={300}
            zoom={14}
            markers={[
              {
                id: mechanic.id,
                lat: mechanic.latitude,
                lng: mechanic.longitude,
                title: mechanic.workshopName || mechanic.fullName,
                subtitle: `${mechanic.workshopAddress}, ${mechanic.city}`,
              },
            ]}
          />
        </div>
      )}

      <div className="card mt-6">
        <h2 className="card-title">Customer Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-muted">
            No reviews have been submitted for this mechanic yet.
          </p>
        ) : (
          <div className="flex" style={{ flexDirection: 'column', gap: '1rem' }}>
            {reviews.map((review) => (
              <div
                key={review.id}
                style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm">{review.customerName}</span>
                    <StarRating value={review.rating} size={15} />
                  </div>
                  <span className="text-xs text-muted">{formatDate(review.createdAt)}</span>
                </div>
                {review.comment && <p className="text-sm text-muted mt-2">{review.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
