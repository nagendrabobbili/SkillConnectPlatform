import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';

export default function CustomerProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    address: '',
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
        const profile = await customerService.getProfile();
        if (active) {
          setForm({
            fullName: profile.fullName || '',
            email: profile.email || '',
            phone: profile.phone || '',
            city: profile.city || '',
            address: profile.address || '',
          });
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Unable to load profile.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    setFieldErrors({});
    try {
      const updated = await customerService.updateProfile({
        fullName: form.fullName,
        phone: form.phone,
        city: form.city,
        address: form.address,
      });
      if (user) {
        updateUser({ ...user, fullName: updated.fullName, phone: updated.phone });
      }
      setSuccess('Profile updated successfully.');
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
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Keep your contact details and default address up to date.</p>
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      <div className="card" style={{ maxWidth: 700 }}>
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
              <span className="form-hint">Email address cannot be changed.</span>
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
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Default Service Address</label>
              <textarea
                className="form-textarea"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
          </div>

          <div className="mt-6">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
