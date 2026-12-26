import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, Car, CheckCircle2, Wrench } from 'lucide-react';
import { authService } from '../../services/authService';
import { getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import AlertBanner from '../../components/AlertBanner';
import BackButton from '../../components/BackButton';
import MapView from '../../components/MapView';

export default function MechanicRegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    experienceYears: '',
    specialization: '',
    supportedCategories: [],
    workshopName: '',
    workshopAddress: '',
    city: '',
    latitude: '',
    longitude: '',
    bio: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function toggleCategory(category) {
    setForm((prev) => {
      const exists = prev.supportedCategories.includes(category);
      const next = exists
        ? prev.supportedCategories.filter((c) => c !== category)
        : [...prev.supportedCategories, category];
      return { ...prev, supportedCategories: next };
    });
  }

  function handlePickLocation(lat, lng) {
    setForm((prev) => ({
      ...prev,
      latitude: lat.toFixed(6),
      longitude: lng.toFixed(6),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (form.supportedCategories.length === 0) {
      setError('Please select at least one supported vehicle category (Two Wheeler or Four Wheeler).');
      setFieldErrors({ supportedCategories: 'Select at least one supported vehicle category.' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      await authService.registerMechanic({
        ...form,
        email: form.email.trim() || null,
        experienceYears: Number(form.experienceYears || 0),
        latitude: form.latitude !== '' ? Number(form.latitude) : null,
        longitude: form.longitude !== '' ? Number(form.longitude) : null,
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Could not submit mechanic registration.');
      setError(msg);
      setFieldErrors(getApiFieldErrors(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <CheckCircle2 size={44} color="#16845b" style={{ margin: '0 auto 1rem' }} />
          <h1>Registration Submitted</h1>
          <p className="text-sm text-muted mt-3">
            Your mechanic account is now <strong>Pending Admin Approval</strong>. Once an
            administrator verifies your profile, you will be able to sign in and accept
            customer service bookings.
          </p>
          <div className="flex flex-wrap gap-3 mt-6" style={{ justifyContent: 'center' }}>
            <Link to="/login/mechanic" className="btn btn-primary">Go to Mechanic Login</Link>
            <Link to="/" className="btn btn-secondary">Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  const parsedLat = form.latitude !== '' ? Number(form.latitude) : null;
  const parsedLng = form.longitude !== '' ? Number(form.longitude) : null;

  return (
    <div className="auth-page">
      <div className="auth-card wide">
        <BackButton to="/" label="Back to Home" />

        <div className="auth-header">
          <h1>Join SkillConnect as a Mechanic</h1>
          <p>
            Submit your professional details and supported vehicle categories. Admin approval
            is required before your profile appears to customers.
          </p>
        </div>

        <AlertBanner type="error" message={error} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="mech-name" className="form-label">
                Full Name <span className="form-required">*</span>
              </label>
              <input
                id="mech-name"
                type="text"
                className={`form-input ${fieldErrors.fullName ? 'has-error' : ''}`}
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                required
              />
              {fieldErrors.fullName && <span className="form-error">{fieldErrors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="mech-phone" className="form-label">
                Phone Number <span className="form-required">*</span>
              </label>
              <input
                id="mech-phone"
                type="tel"
                className={`form-input ${fieldErrors.phone ? 'has-error' : ''}`}
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="e.g. 9876543210"
                required
              />
              {fieldErrors.phone && <span className="form-error">{fieldErrors.phone}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="mech-email" className="form-label">
                Email Address <span className="text-xs text-muted">(Optional)</span>
              </label>
              <input
                id="mech-email"
                type="email"
                className={`form-input ${fieldErrors.email ? 'has-error' : ''}`}
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="Optional — leave blank if none"
              />
              <span className="form-hint">You can sign in anytime using your phone number.</span>
              {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="mech-password" className="form-label">
                Password <span className="form-required">*</span>
              </label>
              <input
                id="mech-password"
                type="password"
                className={`form-input ${fieldErrors.password ? 'has-error' : ''}`}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Minimum 8 characters"
                required
              />
              {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="mech-exp" className="form-label">
                Years of Experience <span className="form-required">*</span>
              </label>
              <input
                id="mech-exp"
                type="number"
                min="0"
                max="60"
                className={`form-input ${fieldErrors.experienceYears ? 'has-error' : ''}`}
                value={form.experienceYears}
                onChange={(e) => setForm((p) => ({ ...p, experienceYears: e.target.value }))}
                required
              />
              {fieldErrors.experienceYears && <span className="form-error">{fieldErrors.experienceYears}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="mech-spec" className="form-label">
                Specialization <span className="form-required">*</span>
              </label>
              <input
                id="mech-spec"
                type="text"
                className={`form-input ${fieldErrors.specialization ? 'has-error' : ''}`}
                value={form.specialization}
                onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
                placeholder="e.g. Engine Repair, Brakes & Diagnostics"
                required
              />
              {fieldErrors.specialization && <span className="form-error">{fieldErrors.specialization}</span>}
            </div>

            <div className="form-group full-width">
              <span className="form-label">
                Supported Vehicle Categories <span className="form-required">*</span>
              </span>
              <div className="checkbox-group">
                <button
                  type="button"
                  className={`checkbox-card ${form.supportedCategories.includes('TWO_WHEELER') ? 'selected' : ''}`}
                  onClick={() => toggleCategory('TWO_WHEELER')}
                >
                  <Bike size={18} />
                  Two Wheeler (Bikes &amp; Scooters)
                </button>
                <button
                  type="button"
                  className={`checkbox-card ${form.supportedCategories.includes('FOUR_WHEELER') ? 'selected' : ''}`}
                  onClick={() => toggleCategory('FOUR_WHEELER')}
                >
                  <Car size={18} />
                  Four Wheeler (Cars &amp; SUVs)
                </button>
              </div>
              {fieldErrors.supportedCategories && (
                <span className="form-error">{fieldErrors.supportedCategories}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="mech-workshop" className="form-label">Workshop Name</label>
              <input
                id="mech-workshop"
                type="text"
                className="form-input"
                value={form.workshopName}
                onChange={(e) => setForm((p) => ({ ...p, workshopName: e.target.value }))}
                placeholder="Optional workshop name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="mech-city" className="form-label">
                City <span className="form-required">*</span>
              </label>
              <input
                id="mech-city"
                type="text"
                className={`form-input ${fieldErrors.city ? 'has-error' : ''}`}
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                placeholder="e.g. Hyderabad"
                required
              />
              {fieldErrors.city && <span className="form-error">{fieldErrors.city}</span>}
            </div>

            <div className="form-group full-width">
              <label htmlFor="mech-address" className="form-label">
                Workshop Address <span className="form-required">*</span>
              </label>
              <input
                id="mech-address"
                type="text"
                className={`form-input ${fieldErrors.workshopAddress ? 'has-error' : ''}`}
                value={form.workshopAddress}
                onChange={(e) => setForm((p) => ({ ...p, workshopAddress: e.target.value }))}
                placeholder="Full street address and landmark"
                required
              />
              {fieldErrors.workshopAddress && <span className="form-error">{fieldErrors.workshopAddress}</span>}
            </div>

            <div className="form-group full-width">
              <span className="form-label">Workshop Pin Location (Optional)</span>
              <span className="form-hint">Click on the map to pin your workshop coordinates for OpenStreetMap discovery.</span>
              <div className="mt-2">
                <MapView
                  height={230}
                  zoom={11}
                  markers={
                    parsedLat != null && parsedLng != null
                      ? [{ id: 'pin', lat: parsedLat, lng: parsedLng, title: form.workshopName || 'Workshop Location' }]
                      : []
                  }
                  onPickLocation={handlePickLocation}
                />
              </div>
              <div className="form-grid mt-2">
                <input
                  type="number"
                  step="any"
                  className="form-input"
                  placeholder="Latitude"
                  value={form.latitude}
                  onChange={(e) => setForm((p) => ({ ...p, latitude: e.target.value }))}
                />
                <input
                  type="number"
                  step="any"
                  className="form-input"
                  placeholder="Longitude"
                  value={form.longitude}
                  onChange={(e) => setForm((p) => ({ ...p, longitude: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="mech-bio" className="form-label">Profile Summary</label>
              <textarea
                id="mech-bio"
                className="form-textarea"
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Briefly describe your automotive repair background, certifications, and services."
              />
            </div>
          </div>

          <div className="mt-4">
            <AlertBanner type="error" message={error} />
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg mt-2" disabled={submitting}>
            <Wrench size={17} />
            <span>{submitting ? 'Submitting Registration...' : 'Register for Admin Approval'}</span>
          </button>
        </form>

        <div className="auth-footer">
          Already approved?{' '}
          <Link to="/login/mechanic" className="font-semibold">Mechanic Login</Link>
        </div>
      </div>
    </div>
  );
}
