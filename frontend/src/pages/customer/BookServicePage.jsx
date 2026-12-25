import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Building2, CalendarCheck, Home, Plus } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { formatCategory, getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import { useBookingDraft } from '../../context/BookingDraftContext';
import BackButton from '../../components/BackButton';
import Breadcrumbs from '../../components/Breadcrumbs';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import MapView from '../../components/MapView';

export default function BookServicePage() {
  const { id: mechanicId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { draft, updateDraft, resetDraft } = useBookingDraft();

  const categoryHint = searchParams.get('category') || draft.category || '';

  const [mechanic, setMechanic] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    category: categoryHint || 'TWO_WHEELER',
    brand: '',
    model: '',
    registrationNumber: '',
    manufactureYear: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [mechData, vehList, profile] = await Promise.all([
          customerService.getMechanicDetails(mechanicId),
          customerService.getVehicles(),
          customerService.getProfile(),
        ]);
        if (!active) return;
        setMechanic(mechData);
        setVehicles(vehList);

        const eligible = vehList.filter((v) =>
          mechData.supportedCategories.includes(v.category)
        );
        const defaultCat = mechData.supportedCategories.includes(categoryHint)
          ? categoryHint
          : mechData.supportedCategories[0];
        setNewVehicle((prev) => ({ ...prev, category: defaultCat }));

        const patch = {};
        if (!draft.vehicleId && eligible.length > 0) {
          patch.vehicleId = String(eligible[0].id);
        }
        if (!draft.scheduledDate) {
          patch.scheduledDate = todayStr;
        }
        if (!draft.serviceAddress && profile.address) {
          patch.serviceAddress = profile.city
            ? `${profile.address}, ${profile.city}`
            : profile.address;
        }
        if (Object.keys(patch).length > 0) {
          updateDraft(patch);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Unable to load booking information.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mechanicId]);

  const eligibleVehicles = mechanic
    ? vehicles.filter((v) => mechanic.supportedCategories.includes(v.category))
    : [];

  async function handleAddVehicleInline(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      const saved = await customerService.addVehicle({
        ...newVehicle,
        manufactureYear: newVehicle.manufactureYear ? Number(newVehicle.manufactureYear) : null,
      });
      setVehicles((prev) => [saved, ...prev]);
      updateDraft({ vehicleId: String(saved.id) });
      setShowAddVehicle(false);
      setNewVehicle({
        category: mechanic.supportedCategories[0],
        brand: '',
        model: '',
        registrationNumber: '',
        manufactureYear: '',
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save vehicle.'));
      setFieldErrors(getApiFieldErrors(err));
    }
  }

  async function handleConfirmBooking(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});

    if (!draft.vehicleId) {
      setFieldErrors({ vehicleId: 'Please select or add a matching vehicle.' });
      return;
    }
    if (draft.serviceMode === 'HOME_SERVICE' && !draft.serviceAddress.trim()) {
      setFieldErrors({ serviceAddress: 'Please enter the service address for Home Service.' });
      return;
    }

    setSubmitting(true);
    try {
      const created = await customerService.createBooking({
        mechanicId: Number(mechanicId),
        vehicleId: Number(draft.vehicleId),
        serviceMode: draft.serviceMode,
        problemDescription: draft.problemDescription.trim(),
        scheduledDate: draft.scheduledDate,
        scheduledTime: draft.scheduledTime,
        serviceAddress:
          draft.serviceMode === 'HOME_SERVICE'
            ? draft.serviceAddress.trim()
            : `${mechanic.workshopAddress}, ${mechanic.city}`,
        serviceLatitude: draft.serviceLatitude,
        serviceLongitude: draft.serviceLongitude,
      });
      resetDraft();
      navigate(`/customer/bookings/${created.id}?created=1`, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not confirm booking.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loader text="Preparing booking form..." />;
  if (!mechanic) {
    return (
      <div>
        <BackButton to="/customer/mechanics" label="Back to Mechanics" />
        <AlertBanner type="error" message={error || 'Mechanic not found.'} />
      </div>
    );
  }

  const detailsLink = `/customer/mechanics/${mechanic.id}${categoryHint ? `?category=${categoryHint}` : ''}`;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/customer/dashboard' },
          { label: 'Find Mechanics', to: `/customer/mechanics${categoryHint ? `?category=${categoryHint}` : ''}` },
          { label: mechanic.fullName, to: detailsLink },
          { label: 'Book Service' },
        ]}
      />
      <BackButton to={detailsLink} label="Back to Mechanic Details" />

      <div className="page-header">
        <div>
          <h1 className="page-title">Step 3: Book Service with {mechanic.fullName}</h1>
          <p className="page-subtitle">
            {mechanic.specialization} · {mechanic.workshopAddress}, {mechanic.city}
          </p>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      <div className="card">
        <form onSubmit={handleConfirmBooking} noValidate className="flex" style={{ flexDirection: 'column', gap: '1.5rem' }}>
          {/* Vehicle selection */}
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <h2 className="card-title" style={{ marginBottom: 0 }}>1. Select Your Vehicle</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowAddVehicle((v) => !v)}
              >
                <Plus size={15} />
                {showAddVehicle ? 'Cancel New Vehicle' : 'Add Vehicle'}
              </button>
            </div>

            {eligibleVehicles.length === 0 && !showAddVehicle && (
              <div className="alert alert-warning">
                <span>
                  You do not have a saved{' '}
                  {mechanic.supportedCategories.map(formatCategory).join(' or ')} yet. Click{' '}
                  <strong>Add Vehicle</strong> above to add one without leaving this page.
                </span>
              </div>
            )}

            {eligibleVehicles.length > 0 && (
              <div className="form-group">
                <select
                  className={`form-select ${fieldErrors.vehicleId ? 'has-error' : ''}`}
                  value={draft.vehicleId}
                  onChange={(e) => updateDraft({ vehicleId: e.target.value })}
                >
                  <option value="">Choose a vehicle...</option>
                  {eligibleVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.model} ({v.registrationNumber}) — {formatCategory(v.category)}
                    </option>
                  ))}
                </select>
                {fieldErrors.vehicleId && <span className="form-error">{fieldErrors.vehicleId}</span>}
              </div>
            )}

            {showAddVehicle && (
              <div className="card card-compact mt-3" style={{ background: 'var(--color-bg)' }}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-select"
                      value={newVehicle.category}
                      onChange={(e) => setNewVehicle((p) => ({ ...p, category: e.target.value }))}
                    >
                      {mechanic.supportedCategories.map((cat) => (
                        <option key={cat} value={cat}>{formatCategory(cat)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Registration Number</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. TS09AB1234"
                      value={newVehicle.registrationNumber}
                      onChange={(e) => setNewVehicle((p) => ({ ...p, registrationNumber: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Brand</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Honda, Hyundai"
                      value={newVehicle.brand}
                      onChange={(e) => setNewVehicle((p) => ({ ...p, brand: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Model</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Activa 6G, i20"
                      value={newVehicle.model}
                      onChange={(e) => setNewVehicle((p) => ({ ...p, model: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleAddVehicleInline}>
                    Save &amp; Select Vehicle
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Service Mode */}
          <div>
            <h2 className="card-title">2. Choose Service Mode</h2>
            <div className="mode-grid">
              <button
                type="button"
                className={`mode-option ${draft.serviceMode === 'HOME_SERVICE' ? 'selected' : ''}`}
                onClick={() => updateDraft({ serviceMode: 'HOME_SERVICE' })}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <Home size={18} color="#e87524" />
                  Home Service
                </div>
                <span className="text-xs text-muted">
                  The mechanic visits your entered home or roadside location.
                </span>
              </button>

              <button
                type="button"
                className={`mode-option ${draft.serviceMode === 'WORKSHOP_SERVICE' ? 'selected' : ''}`}
                onClick={() => updateDraft({ serviceMode: 'WORKSHOP_SERVICE' })}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <Building2 size={18} color="#e87524" />
                  Workshop Service
                </div>
                <span className="text-xs text-muted">
                  Visit {mechanic.workshopName || `${mechanic.fullName}'s workshop`} at {mechanic.workshopAddress}, {mechanic.city}.
                </span>
              </button>
            </div>
          </div>

          {/* Date, Time & Problem */}
          <div>
            <h2 className="card-title">3. Service Details</h2>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="bk-date" className="form-label">
                  Preferred Date <span className="form-required">*</span>
                </label>
                <input
                  id="bk-date"
                  type="date"
                  min={todayStr}
                  className={`form-input ${fieldErrors.scheduledDate ? 'has-error' : ''}`}
                  value={draft.scheduledDate}
                  onChange={(e) => updateDraft({ scheduledDate: e.target.value })}
                  required
                />
                {fieldErrors.scheduledDate && <span className="form-error">{fieldErrors.scheduledDate}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="bk-time" className="form-label">
                  Preferred Time <span className="form-required">*</span>
                </label>
                <input
                  id="bk-time"
                  type="time"
                  className={`form-input ${fieldErrors.scheduledTime ? 'has-error' : ''}`}
                  value={draft.scheduledTime}
                  onChange={(e) => updateDraft({ scheduledTime: e.target.value })}
                  required
                />
                {fieldErrors.scheduledTime && <span className="form-error">{fieldErrors.scheduledTime}</span>}
              </div>

              <div className="form-group full-width">
                <label htmlFor="bk-desc" className="form-label">
                  Problem Description / Service Needed <span className="form-required">*</span>
                </label>
                <textarea
                  id="bk-desc"
                  className={`form-textarea ${fieldErrors.problemDescription ? 'has-error' : ''}`}
                  placeholder="Describe the issue clearly (e.g. engine oil change, squeaking front brake pads, battery starting issue)."
                  value={draft.problemDescription}
                  onChange={(e) => updateDraft({ problemDescription: e.target.value })}
                  required
                />
                {fieldErrors.problemDescription && (
                  <span className="form-error">{fieldErrors.problemDescription}</span>
                )}
              </div>

              {draft.serviceMode === 'HOME_SERVICE' && (
                <>
                  <div className="form-group full-width">
                    <label htmlFor="bk-addr" className="form-label">
                      Service Address <span className="form-required">*</span>
                    </label>
                    <input
                      id="bk-addr"
                      type="text"
                      className={`form-input ${fieldErrors.serviceAddress ? 'has-error' : ''}`}
                      placeholder="House number, street, area, landmark, city"
                      value={draft.serviceAddress}
                      onChange={(e) => updateDraft({ serviceAddress: e.target.value })}
                      required
                    />
                    {fieldErrors.serviceAddress && (
                      <span className="form-error">{fieldErrors.serviceAddress}</span>
                    )}
                  </div>
                  <div className="form-group full-width">
                    <span className="form-label">Pin Service Location on Map (Optional)</span>
                    <div className="mt-2">
                      <MapView
                        height={220}
                        zoom={12}
                        markers={
                          draft.serviceLatitude != null && draft.serviceLongitude != null
                            ? [{ id: 'svc', lat: draft.serviceLatitude, lng: draft.serviceLongitude, title: 'Your service location' }]
                            : []
                        }
                        onPickLocation={(lat, lng) =>
                          updateDraft({ serviceLatitude: Number(lat.toFixed(6)), serviceLongitude: Number(lng.toFixed(6)) })
                        }
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem' }}>
            <Link to={detailsLink} className="btn btn-secondary">
              Back
            </Link>
            <button type="submit" className="btn btn-accent btn-lg" disabled={submitting}>
              <CalendarCheck size={18} />
              <span>{submitting ? 'Confirming Booking...' : 'Confirm Booking'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
