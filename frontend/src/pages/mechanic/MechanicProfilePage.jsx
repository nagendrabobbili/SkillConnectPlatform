import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { mechanicService } from '../../services/mechanicService';
import { getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import { SERVICE_CATEGORIES } from '../../services/serviceCategories';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import LocationPicker from '../../components/LocationPicker';
import VoiceInputButton from '../../components/VoiceInputButton';
import SparePartsManager from '../../components/SparePartsManager';

export default function MechanicProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    experienceYears: 0,
    specialization: '',
    supportedCategories: [],
    serviceTypes: [],
    workshopName: '',
    workshopAddress: '',
    city: '',
    latitude: '',
    longitude: '',
    bio: '',
    approvalStatus: '',
    adminRemarks: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const mp = await mechanicService.getProfile();
        if (active) {
          setForm({
            fullName: mp.fullName || '',
            email: mp.email || '',
            phone: mp.phone || '',
            experienceYears: mp.experienceYears ?? 0,
            specialization: mp.specialization || '',
            supportedCategories: mp.supportedCategories || [],
            serviceTypes: mp.serviceTypes || (mp.supportedCategories || []).map((c) =>
              c === 'TWO_WHEELER' ? 'TWO_WHEELER_MECHANIC' : 'FOUR_WHEELER_MECHANIC'
            ),
            workshopName: mp.workshopName || '',
            workshopAddress: mp.workshopAddress || '',
            city: mp.city || '',
            latitude: mp.latitude ?? '',
            longitude: mp.longitude ?? '',
            bio: mp.bio || '',
            approvalStatus: mp.approvalStatus || '',
            adminRemarks: mp.adminRemarks || '',
          });
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Unable to load mechanic profile.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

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

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setFieldErrors({});
    if (form.serviceTypes.length === 0) {
      setFieldErrors({ serviceTypes: 'Select at least one service category.' });
      return;
    }

    setSaving(true);
    try {
      const updated = await mechanicService.updateProfile({
        fullName: form.fullName,
        phone: form.phone,
        experienceYears: Number(form.experienceYears),
        specialization: form.specialization,
        supportedCategories: form.supportedCategories,
        serviceTypes: form.serviceTypes,
        workshopName: form.workshopName,
        workshopAddress: form.workshopAddress,
        city: form.city,
        latitude: form.latitude !== '' ? Number(form.latitude) : null,
        longitude: form.longitude !== '' ? Number(form.longitude) : null,
        bio: form.bio,
      });
      if (user) {
        updateUser({ ...user, fullName: updated.fullName, phone: updated.phone });
      }
      setSuccess('Mechanic profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update profile.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader text="Loading profile..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">My Mechanic Profile</h1>
            {form.approvalStatus && <StatusBadge status={form.approvalStatus} />}
          </div>
          <p className="page-subtitle">Keep your skills, supported vehicle categories, and workshop location accurate.</p>
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      <div className="card">
        <form onSubmit={handleSave} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name <span className="form-required">*</span></label>
              <input
                type="text"
                className={`form-input ${fieldErrors.fullName ? 'has-error' : ''}`}
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              />
              {fieldErrors.fullName && <span className="form-error">{fieldErrors.fullName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" value={form.email} disabled />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number <span className="form-required">*</span></label>
              <input
                type="tel"
                className={`form-input ${fieldErrors.phone ? 'has-error' : ''}`}
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
              {fieldErrors.phone && <span className="form-error">{fieldErrors.phone}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Experience (Years) <span className="form-required">*</span></label>
              <input
                type="number"
                min="0"
                max="60"
                className="form-input"
                value={form.experienceYears}
                onChange={(e) => setForm((p) => ({ ...p, experienceYears: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Specialization <span className="form-required">*</span></label>
              <input
                type="text"
                className="form-input"
                value={form.specialization}
                onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Workshop Name</label>
              <input
                type="text"
                className="form-input"
                value={form.workshopName}
                onChange={(e) => setForm((p) => ({ ...p, workshopName: e.target.value }))}
              />
            </div>

            <div className="form-group full-width">
              <span className="form-label">Service Categories You Offer <span className="form-required">*</span></span>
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
              {fieldErrors.serviceTypes && <span className="form-error">{fieldErrors.serviceTypes}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">City <span className="form-required">*</span></label>
              <input
                type="text"
                className="form-input"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Workshop Address <span className="form-required">*</span></label>
              <input
                type="text"
                className="form-input"
                value={form.workshopAddress}
                onChange={(e) => setForm((p) => ({ ...p, workshopAddress: e.target.value }))}
              />
            </div>

            <div className="form-group full-width">
              <LocationPicker
                label="Workshop Location (Use Current Location or Search)"
                latitude={form.latitude}
                longitude={form.longitude}
                addressHint={form.workshopAddress}
                markerTitle={form.workshopName || form.fullName}
                height={240}
                onSelectLocation={({ lat, lng, address, city }) =>
                  setForm((p) => ({
                    ...p,
                    latitude: String(lat),
                    longitude: String(lng),
                    ...(address ? { workshopAddress: address } : {}),
                    ...(city ? { city } : {}),
                  }))
                }
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Profile Summary</label>
              <textarea
                className="form-textarea"
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Type or speak about your repair skills and services."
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

          <div className="mt-6">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>
      </div>

      <SparePartsManager />
    </div>
  );
}
