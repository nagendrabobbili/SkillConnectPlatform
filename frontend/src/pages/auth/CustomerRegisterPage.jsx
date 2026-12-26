import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { authService } from '../../services/authService';
import { getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import { useAuth } from '../../hooks/useAuth';
import AlertBanner from '../../components/AlertBanner';
import BackButton from '../../components/BackButton';

export default function CustomerRegisterPage() {
  const navigate = useNavigate();
  const { persistSession } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    city: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const data = await authService.registerCustomer({
        ...form,
        email: form.email.trim() || null,
      });
      persistSession(data.token, data.user);
      navigate('/customer/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not complete registration.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card wide">
        <BackButton to="/" label="Back to Home" />

        <div className="auth-header">
          <h1>Create Customer Account</h1>
          <p>Register to find verified two-wheeler and four-wheeler mechanics near you.</p>
        </div>

        <AlertBanner type="error" message={error} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="cust-name" className="form-label">
                Full Name <span className="form-required">*</span>
              </label>
              <input
                id="cust-name"
                type="text"
                className={`form-input ${fieldErrors.fullName ? 'has-error' : ''}`}
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="Your full name"
                required
              />
              {fieldErrors.fullName && <span className="form-error">{fieldErrors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="cust-phone" className="form-label">
                Phone Number <span className="form-required">*</span>
              </label>
              <input
                id="cust-phone"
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
              <label htmlFor="cust-email" className="form-label">
                Email Address <span className="text-xs text-muted">(Optional)</span>
              </label>
              <input
                id="cust-email"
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
              <label htmlFor="cust-password" className="form-label">
                Password <span className="form-required">*</span>
              </label>
              <input
                id="cust-password"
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
              <label htmlFor="cust-city" className="form-label">City</label>
              <input
                id="cust-city"
                type="text"
                className="form-input"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                placeholder="e.g. Hyderabad"
              />
            </div>

            <div className="form-group">
              <label htmlFor="cust-address" className="form-label">Default Address</label>
              <input
                id="cust-address"
                type="text"
                className="form-input"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Street, area, landmark"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-accent btn-block btn-lg mt-6" disabled={submitting}>
            <UserPlus size={17} />
            <span>{submitting ? 'Creating Account...' : 'Create Customer Account'}</span>
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login/customer" className="font-semibold">Customer Login</Link>
        </div>
      </div>
    </div>
  );
}
