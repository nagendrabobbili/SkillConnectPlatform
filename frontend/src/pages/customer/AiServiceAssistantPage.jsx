import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation, PackageCheck, Sparkles, Star } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { getApiErrorMessage } from '../../services/formatUtils';
import { SERVICE_CATEGORIES, formatServiceType } from '../../services/serviceCategories';
import { useBookingDraft } from '../../context/BookingDraftContext';
import BackButton from '../../components/BackButton';
import Breadcrumbs from '../../components/Breadcrumbs';
import AlertBanner from '../../components/AlertBanner';
import VoiceInputButton from '../../components/VoiceInputButton';
import LocationPicker from '../../components/LocationPicker';
import EmptyState from '../../components/EmptyState';

export default function AiServiceAssistantPage() {
  const { updateDraft } = useBookingDraft();

  const [problem, setProblem] = useState('');
  const [preferredType, setPreferredType] = useState('');
  const [city, setCity] = useState('');
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [address, setAddress] = useState('');
  const [maxDistanceKm, setMaxDistanceKm] = useState(25);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleAnalyze(event) {
    event.preventDefault();
    setError('');
    if (!problem.trim()) {
      setError('Please type or speak your problem first.');
      return;
    }

    setLoading(true);
    try {
      const data = await customerService.getAiRecommendations({
        problemDescription: problem.trim(),
        preferredServiceType: preferredType || null,
        city: city.trim() || null,
        latitude: lat,
        longitude: lng,
        maxDistanceKm: Number(maxDistanceKm),
      });
      setResult(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not analyze your problem right now.'));
    } finally {
      setLoading(false);
    }
  }

  function handleBookRecommended(providerId, serviceType) {
    updateDraft({
      problemDescription: problem.trim(),
      category: serviceType === 'TWO_WHEELER_MECHANIC'
        ? 'TWO_WHEELER'
        : serviceType === 'FOUR_WHEELER_MECHANIC'
          ? 'FOUR_WHEELER'
          : '',
      serviceLatitude: lat,
      serviceLongitude: lng,
      serviceAddress: address || city,
    });
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/customer/dashboard' },
          { label: 'AI Service Finder' },
        ]}
      />
      <BackButton to="/customer/dashboard" label="Back to Dashboard" />

      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Sparkles size={24} color="#e87524" />
            Smart AI Service Finder
          </h1>
          <p className="page-subtitle">
            Speak or describe your problem — we suggest the right service type, likely spare parts, and nearby professionals who carry them.
          </p>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      <div className="card">
        <form onSubmit={handleAnalyze} className="flex" style={{ flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label htmlFor="ai-problem" className="form-label">
              Describe Your Problem <span className="form-required">*</span>
            </label>
            <textarea
              id="ai-problem"
              className="form-textarea"
              placeholder="Example: My bike is not starting and brake feels loose — OR — Bathroom pipe is leaking — OR — Ceiling fan is moving very slow."
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
            />
            <VoiceInputButton
              label="Speak Your Problem (Any Language)"
              onTranscript={(spoken) =>
                setProblem((prev) => (prev ? `${prev.trim()} ${spoken}` : spoken))
              }
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="ai-cat" className="form-label">Service Category (Optional — Auto-Detected)</label>
              <select
                id="ai-cat"
                className="form-select"
                value={preferredType}
                onChange={(e) => setPreferredType(e.target.value)}
              >
                <option value="">Auto-detect from my problem</option>
                {SERVICE_CATEGORIES.map((cat) => (
                  <option key={cat.code} value={cat.code}>{cat.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ai-dist" className="form-label">Search Radius</label>
              <select
                id="ai-dist"
                className="form-select"
                value={maxDistanceKm}
                onChange={(e) => setMaxDistanceKm(e.target.value)}
              >
                <option value="5">Within 5 km</option>
                <option value="15">Within 15 km</option>
                <option value="25">Within 25 km</option>
                <option value="50">Within 50 km</option>
                <option value="100">Within 100 km</option>
              </select>
            </div>
          </div>

          <LocationPicker
            label="Your Location (Use Current Location or Search Area)"
            latitude={lat}
            longitude={lng}
            addressHint={address}
            height={220}
            markerTitle="Your location"
            onSelectLocation={(loc) => {
              setLat(loc.lat);
              setLng(loc.lng);
              if (loc.address) setAddress(loc.address);
              if (loc.city) setCity(loc.city);
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted">
              {city ? `Detected area: ${city}` : 'Add your location to sort providers by distance.'}
            </span>
            <button type="submit" className="btn btn-accent btn-lg" disabled={loading}>
              <Sparkles size={18} />
              <span>{loading ? 'Analyzing Problem...' : 'Find Best Nearby Professional'}</span>
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div className="mt-6 flex" style={{ flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <h2 className="card-title" style={{ marginBottom: 0 }}>Problem Analysis</h2>
              <span className={`badge ${result.analysisMode === 'GEMINI_AI' ? 'badge-success' : 'badge-navy'}`}>
                {result.analysisMode === 'GEMINI_AI' ? 'Gemini AI Analysis' : 'Smart Match Analysis'}
              </span>
            </div>

            <div className="form-grid" style={{ gap: '0.9rem' }}>
              <div>
                <div className="text-xs font-semibold text-muted" style={{ textTransform: 'uppercase' }}>Recommended Service</div>
                <div className="font-semibold mt-1">{result.detectedServiceLabel || formatServiceType(result.detectedServiceType)}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-muted" style={{ textTransform: 'uppercase' }}>Urgency</div>
                <span className={`badge mt-1 ${result.urgency === 'HIGH' ? 'badge-danger' : result.urgency === 'LOW' ? 'badge-success' : 'badge-warning'}`}>
                  {result.urgency}
                </span>
              </div>
              <div className="full-width">
                <div className="text-xs font-semibold text-muted" style={{ textTransform: 'uppercase' }}>Summary</div>
                <p className="text-sm mt-1">{result.issueSummary}</p>
              </div>
              <div className="full-width">
                <div className="text-xs font-semibold text-muted" style={{ textTransform: 'uppercase' }}>Likely Spare Parts / Materials</div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(result.suggestedParts || []).map((part) => (
                    <span key={part} className="badge badge-navy">
                      <PackageCheck size={13} />
                      {part}
                    </span>
                  ))}
                </div>
              </div>
              <div className="full-width">
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  <span><strong>Tip:</strong> {result.advice}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">
              Best Nearby Matches ({result.recommendations?.length ?? 0})
            </h2>

            {(!result.recommendations || result.recommendations.length === 0) ? (
              <EmptyState
                icon={Navigation}
                title="No matching providers nearby yet"
                description="Try increasing your search radius, clearing the city, or browsing all providers for this service category."
                action={
                  <Link
                    to={`/customer/mechanics?serviceType=${result.detectedServiceType}`}
                    className="btn btn-primary"
                  >
                    Browse All {result.detectedServiceLabel}
                  </Link>
                }
              />
            ) : (
              <div className="cards-grid">
                {result.recommendations.map((rec) => {
                  const p = rec.provider;
                  const bookUrl = `/customer/mechanics/${p.id}/book?serviceType=${result.detectedServiceType}`;
                  return (
                    <article key={p.id} className="mechanic-card">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h3 style={{ fontSize: '1.05rem' }}>{p.fullName}</h3>
                          {p.workshopName && <p className="text-xs text-muted">{p.workshopName}</p>}
                        </div>
                        <span className="badge badge-success">{rec.matchScore}% Match</span>
                      </div>

                      <p className="text-sm text-muted">{p.specialization}</p>

                      <div className="flex flex-wrap gap-2">
                        {rec.matchReasons.map((reason) => (
                          <span key={reason} className="badge badge-navy">{reason}</span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted">
                        <span className="flex items-center gap-1">
                          <MapPin size={13} />
                          {rec.distanceKm != null ? `${rec.distanceKm} km · ` : ''}{p.city}
                        </span>
                        <span className="flex items-center gap-1">
                          <Star size={13} color="#e87524" fill={p.totalReviews > 0 ? '#e87524' : 'none'} />
                          {p.totalReviews > 0 ? `${p.averageRating} (${p.totalReviews})` : 'New'}
                        </span>
                      </div>

                      <div className="flex gap-2 mt-2">
                        <Link
                          to={`/customer/mechanics/${p.id}?serviceType=${result.detectedServiceType}`}
                          className="btn btn-secondary btn-sm"
                          style={{ flex: 1 }}
                        >
                          View Details
                        </Link>
                        <Link
                          to={bookUrl}
                          onClick={() => handleBookRecommended(p.id, result.detectedServiceType)}
                          className="btn btn-accent btn-sm"
                          style={{ flex: 1 }}
                        >
                          Book Service
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
