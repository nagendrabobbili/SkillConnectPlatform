import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Wrench } from 'lucide-react';
import { authService } from '../../services/authService';
import { getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import { SERVICE_CATEGORIES } from '../../services/serviceCategories';
import AlertBanner from '../../components/AlertBanner';
import BackButton from '../../components/BackButton';
import LocationPicker from '../../components/LocationPicker';
import VoiceInputButton from '../../components/VoiceInputButton';

export default function MechanicRegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    experienceYears: '',
    specialization: '',
    supportedCategories: [],
    serviceTypes: [],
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

  function toggleServiceType(cat) {
    setForm((prev) => {
      const exists = prev.serviceTypes.includes(cat.code);
      const nextTypes = exists
        ? prev.serviceTypes.filter((c) => c !== cat.code)
        : [...prev.serviceTypes, cat.code];
      const nextLegacy = nextTypes
        .map((code) => SERVICE_CATEGORIES.find((s) => s.code === code)?.legacyVehicleCategory)
        .filter(Boolean);
      return {
        ...prev,
        serviceTypes: nextTypes,
        supportedCategories: [...new Set(nextLegacy)],
      };
    });
  }

  function handleLocationSelect({ lat, lng, address, city }) {
    setForm((prev) => ({
      ...prev,
      latitude: String(lat),
      longitude: String(lng),
      ...(address && !prev.workshopAddress.trim() ? { workshopAddress: address } : {}),
      ...(city && !prev.city.trim() ? { city } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (form.serviceTypes.length === 0) {
      setError('Please select at least one service category you provide.');
      setFieldErrors({ serviceTypes: 'Select at least one service category.' });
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

  return (
    <div className="auth-page">
      <div className="auth-card wide">
        <BackButton to="/" label="Back to Home" />

        <div className="auth-header">
          <h1>Join SkillConnect as a Local Service Professional</h1>
          <p>
            Select the services you offer (mechanics, plumbing, electrical, carpentry, AC repair, cleaning, or painting).
            Admin approval is required before your profile appears to customers.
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
                Service Categories You Offer <span className="form-required">*</span>
              </span>
              <span className="form-hint">Choose one or more fields of work.</span>
              <div className="checkbox-group mt-2">
                {SERVICE_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const selected = form.serviceTypes.includes(cat.code);
                  return (
                    <button
                      key={cat.code}
                      type="button"
                      className={`checkbox-card ${selected ? 'selected' : ''}`}
                      onClick={() => toggleServiceType(cat)}
                    >
                      <Icon size={17} />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
              {fieldErrors.serviceTypes && (
                <span className="form-error">{fieldErrors.serviceTypes}</span>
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
              <LocationPicker
                label="Workshop Location (Use Current Location or Search)"
                latitude={form.latitude}
                longitude={form.longitude}
                addressHint={form.workshopAddress}
                markerTitle={form.workshopName || 'Workshop Location'}
                height={230}
                onSelectLocation={handleLocationSelect}
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="mech-bio" className="form-label">Profile Summary</label>
              <textarea
                id="mech-bio"
                className="form-textarea"
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Type or speak about your repair skills, experience, and services."
              />
              <VoiceInputButton
                label="Speak About Your Experience"
                onTranscript={(spoken) =>
                  setForm((p) => ({
                    ...p,
                    bio: p.bio ? `${p.bio.trim()} ${spoken}` : spoken,
                  }))
                }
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
