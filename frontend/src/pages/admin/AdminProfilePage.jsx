import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/Loader';
import AlertBanner from '../../components/AlertBanner';

export default function AdminProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await adminService.getProfile();
        if (active) {
          setForm({
            fullName: data.fullName || '',
            email: data.email || '',
            phone: data.phone || '',
          });
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Unable to load admin profile.'));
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
      const updated = await adminService.updateProfile({
        fullName: form.fullName,
        phone: form.phone,
      });
      if (user) {
        updateUser({ ...user, fullName: updated.fullName, phone: updated.phone });
      }
      setSuccess('Admin profile updated.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update profile.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader text="Loading admin profile..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Profile</h1>
          <p className="page-subtitle">Manage your administrator display name and phone number.</p>
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      <div className="card" style={{ maxWidth: 600 }}>
        <form onSubmit={handleSave} noValidate className="flex" style={{ flexDirection: 'column', gap: '1rem' }}>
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

          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
