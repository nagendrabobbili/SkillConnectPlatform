import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { List, LocateFixed, Map, MapPin, RotateCcw, Search, Star, Wrench } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { getCurrentCoordinates, reverseGeocode } from '../../services/locationService';
import { formatCategory, getApiErrorMessage } from '../../services/formatUtils';
import { SERVICE_CATEGORIES, formatServiceType } from '../../services/serviceCategories';
import { useBookingDraft } from '../../context/BookingDraftContext';
import BackButton from '../../components/BackButton';
import Breadcrumbs from '../../components/Breadcrumbs';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import MapView from '../../components/MapView';

export default function FindMechanicsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { draft, updateDraft } = useBookingDraft();

  const initialServiceType =
    searchParams.get('serviceType') ||
    (searchParams.get('category') === 'FOUR_WHEELER'
      ? 'FOUR_WHEELER_MECHANIC'
      : searchParams.get('category') === 'TWO_WHEELER'
        ? 'TWO_WHEELER_MECHANIC'
        : draft.category === 'FOUR_WHEELER'
          ? 'FOUR_WHEELER_MECHANIC'
          : draft.category === 'TWO_WHEELER'
            ? 'TWO_WHEELER_MECHANIC'
            : '');

  const [filters, setFilters] = useState({
    serviceType: initialServiceType,
    category: '',
    city: '',
    minExperience: '',
    minRating: '',
    specialization: '',
    available: '',
    search: '',
  });
  const [mechanics, setMechanics] = useState([]);
  const [viewMode, setViewMode] = useState('list');
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const loadMechanics = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await customerService.findMechanics(activeFilters);
      setMechanics(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load mechanics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMechanics({ ...filters, serviceType: initialServiceType, category: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialServiceType]);

  function handleApplyFilters(event) {
    event.preventDefault();
    const nextParams = filters.serviceType ? { serviceType: filters.serviceType } : {};
    setSearchParams(nextParams);
    loadMechanics({ ...filters, category: '' });
  }

  function handleResetFilters() {
    const reset = {
      serviceType: filters.serviceType,
      category: '',
      city: '',
      minExperience: '',
      minRating: '',
      specialization: '',
      available: '',
      search: '',
    };
    setFilters(reset);
    loadMechanics(reset);
  }

  async function handleUseMyLocation() {
    setLocating(true);
    setError('');
    try {
      const coords = await getCurrentCoordinates();
      const place = await reverseGeocode(coords.lat, coords.lng);
      if (place.city) {
        const nextFilters = { ...filters, city: place.city };
        setFilters(nextFilters);
        loadMechanics(nextFilters);
      } else {
        setError('Detected your location, but could not identify your city name. Please type your city manually.');
      }
    } catch (err) {
      setError(err.message || 'Could not detect your current location.');
    } finally {
      setLocating(false);
    }
  }

  const mapMarkers = mechanics
    .filter((m) => m.latitude != null && m.longitude != null)
    .map((m) => ({
      id: m.id,
      lat: m.latitude,
      lng: m.longitude,
      title: m.workshopName || m.fullName,
      subtitle: `${m.specialization} · ${m.city} (${m.experienceYears} yrs exp)`,
    }));

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/customer/dashboard' },
          { label: 'Browse Services', to: '/customer/vehicles/select' },
          { label: filters.serviceType ? formatServiceType(filters.serviceType) : 'All Local Professionals' },
        ]}
      />
      <BackButton to="/customer/vehicles/select" label="Change Service Category" />

      <div className="page-header">
        <div>
          <h1 className="page-title">
            Step 2: Find {filters.serviceType ? formatServiceType(filters.serviceType) : 'Local Service Professionals'}
          </h1>
          <p className="page-subtitle">
            Showing only administrator-approved local professionals matching your selected service.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={handleUseMyLocation}
            disabled={locating}
          >
            <LocateFixed size={15} />
            <span>{locating ? 'Locating...' : 'Use Current Location'}</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('list')}
          >
            <List size={15} />
            List View
          </button>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'map' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('map')}
          >
            <Map size={15} />
            Map View
          </button>
        </div>
      </div>

      <form className="filter-bar" onSubmit={handleApplyFilters}>
        <div className="form-group">
          <label htmlFor="f-service" className="form-label">Service Category</label>
          <select
            id="f-service"
            className="form-select"
            value={filters.serviceType}
            onChange={(e) => setFilters((p) => ({ ...p, serviceType: e.target.value }))}
          >
            <option value="">All Services</option>
            {SERVICE_CATEGORIES.map((cat) => (
              <option key={cat.code} value={cat.code}>{cat.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="f-city" className="form-label">City</label>
          <input
            id="f-city"
            type="text"
            className="form-input"
            placeholder="e.g. Hyderabad"
            value={filters.city}
            onChange={(e) => setFilters((p) => ({ ...p, city: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label htmlFor="f-spec" className="form-label">Specialization</label>
          <input
            id="f-spec"
            type="text"
            className="form-input"
            placeholder="e.g. Brakes, Engine"
            value={filters.specialization}
            onChange={(e) => setFilters((p) => ({ ...p, specialization: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label htmlFor="f-exp" className="form-label">Min Experience</label>
          <select
            id="f-exp"
            className="form-select"
            value={filters.minExperience}
            onChange={(e) => setFilters((p) => ({ ...p, minExperience: e.target.value }))}
          >
            <option value="">Any experience</option>
            <option value="2">2+ years</option>
            <option value="5">5+ years</option>
            <option value="10">10+ years</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="f-rating" className="form-label">Min Rating</label>
          <select
            id="f-rating"
            className="form-select"
            value={filters.minRating}
            onChange={(e) => setFilters((p) => ({ ...p, minRating: e.target.value }))}
          >
            <option value="">Any rating</option>
            <option value="3">3.0+ stars</option>
            <option value="4">4.0+ stars</option>
            <option value="4.5">4.5+ stars</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="f-avail" className="form-label">Availability</label>
          <select
            id="f-avail"
            className="form-select"
            value={filters.available}
            onChange={(e) => setFilters((p) => ({ ...p, available: e.target.value }))}
          >
            <option value="">All</option>
            <option value="true">Available Now</option>
            <option value="false">Currently Busy</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
            <Search size={15} />
            Apply Filters
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            title="Clear filters"
            onClick={handleResetFilters}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </form>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <Loader text="Searching verified mechanics..." />
      ) : mechanics.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No matching mechanics found"
          description="Try widening your city, experience, or rating filters, or check back once more mechanics are approved."
          action={
            <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
              Clear All Filters
            </button>
          }
        />
      ) : viewMode === 'map' ? (
        <div className="card">
          <div className="mb-4">
            <h2 className="card-title" style={{ marginBottom: 2 }}>Mechanic Locations</h2>
            <p className="text-xs text-muted">
              {mapMarkers.length} of {mechanics.length} matching mechanic(s) shared map coordinates.
            </p>
          </div>
          <MapView markers={mapMarkers} height={440} zoom={11} />
          <div className="cards-grid mt-6">
            {mechanics.map((m) => (
              <MechanicResultCard key={m.id} mechanic={m} serviceType={filters.serviceType} />
            ))}
          </div>
        </div>
      ) : (
        <div className="cards-grid">
          {mechanics.map((m) => (
            <MechanicResultCard key={m.id} mechanic={m} serviceType={filters.serviceType} />
          ))}
        </div>
      )}
    </div>
  );
}

function MechanicResultCard({ mechanic, serviceType }) {
  const tags = mechanic.serviceTypes?.length
    ? mechanic.serviceTypes.map((code) => ({ key: code, label: formatServiceType(code) }))
    : (mechanic.supportedCategories || []).map((cat) => ({ key: cat, label: formatCategory(cat) }));
  const query = serviceType ? `?serviceType=${serviceType}` : '';
  return (
    <article className="mechanic-card">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 style={{ fontSize: '1.05rem' }}>{mechanic.fullName}</h3>
          {mechanic.workshopName && (
            <p className="text-xs text-muted">{mechanic.workshopName}</p>
          )}
        </div>
        <StatusBadge
          status={mechanic.available ? 'AVAILABLE' : 'UNAVAILABLE'}
          label={mechanic.available ? 'Available' : 'Busy'}
        />
      </div>

      <p className="text-sm text-muted">{mechanic.specialization}</p>

      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag.key} className="badge badge-navy">{tag.label}</span>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-muted">
        <span className="flex items-center gap-2">
          <MapPin size={14} />
          {mechanic.city}
        </span>
        <span>{mechanic.experienceYears} yrs experience</span>
        <span className="flex items-center gap-2">
          <Star size={14} color="#e87524" fill={mechanic.totalReviews > 0 ? '#e87524' : 'none'} />
          {mechanic.totalReviews > 0 ? `${mechanic.averageRating} (${mechanic.totalReviews})` : 'New'}
        </span>
      </div>

      <div className="flex gap-2 mt-2">
        <Link
          to={`/customer/mechanics/${mechanic.id}${query}`}
          className="btn btn-secondary btn-sm"
          style={{ flex: 1 }}
        >
          View Details
        </Link>
        <Link
          to={`/customer/mechanics/${mechanic.id}/book${query}`}
          className={`btn btn-accent btn-sm ${!mechanic.available ? 'disabled' : ''}`}
          style={{ flex: 1, pointerEvents: mechanic.available ? 'auto' : 'none', opacity: mechanic.available ? 1 : 0.5 }}
        >
          Book Service
        </Link>
      </div>
    </article>
  );
}
