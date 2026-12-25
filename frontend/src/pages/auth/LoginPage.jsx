import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { authService } from '../../services/authService';
import { getApiErrorMessage, getApiFieldErrors } from '../../services/formatUtils';
import { useAuth } from '../../hooks/useAuth';
import AlertBanner from '../../components/AlertBanner';
import BackButton from '../../components/BackButton';

const PORTAL_CONFIG = {
  CUSTOMER: {
    title: 'Customer Login',
    subtitle: 'Sign in to find verified mechanics, book services, and track your bookings.',
    redirectTo: '/customer/dashboard',
    registerLink: '/register/customer',
    registerLabel: 'Create Customer Account',
    buttonLabel: 'Sign In as Customer',
  },
  MECHANIC: {
    title: 'Mechanic Login',
    subtitle: 'Sign in after admin approval to manage requests, jobs, and availability.',
    redirectTo: '/mechanic/dashboard',
    registerLink: '/register/mechanic',
    registerLabel: 'Register as a Mechanic',
    buttonLabel: 'Sign In as Mechanic',
  },
  ADMIN: {
    title: 'Admin Login',
    subtitle: 'Authorized SkillConnect administrator access only.',
    redirectTo: '/admin/dashboard',
    registerLink: null,
    registerLabel: null,
    buttonLabel: 'Sign In to Admin Console',
  },
};

export default function LoginPage({ role }) {
  const cfg = PORTAL_CONFIG[role];
  const navigate = useNavigate();
  const { persistSession } = useAuth();

  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const data = await authService.login({
        identifier: form.identifier.trim(),
        password: form.password,
        expectedRole: role,
      });
      persistSession(data.token, data.user);
      navigate(cfg.redirectTo, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to sign in. Please check your credentials.'));
      setFieldErrors(getApiFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <BackButton to="/" label="Back to Home" />

        <div className="auth-header">
          <h1>{cfg.title}</h1>
          <p>{cfg.subtitle}</p>
        </div>

        <AlertBanner type="error" message={error} />

        <form onSubmit={handleSubmit} noValidate className="flex" style={{ flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label htmlFor="login-identifier" className="form-label">
              Phone Number or Email <span className="form-required">*</span>
            </label>
            <input
              id="login-identifier"
              type="text"
              className={`form-input ${fieldErrors.identifier || fieldErrors.email ? 'has-error' : ''}`}
              placeholder="e.g. 9876543210 or name@example.com"
              value={form.identifier}
              onChange={(e) => setForm((p) => ({ ...p, identifier: e.target.value }))}
              required
            />
            {(fieldErrors.identifier || fieldErrors.email) && (
              <span className="form-error">{fieldErrors.identifier || fieldErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password <span className="form-required">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              className={`form-input ${fieldErrors.password ? 'has-error' : ''}`}
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              required
            />
            {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg mt-2" disabled={submitting}>
            <LogIn size={17} />
            <span>{submitting ? 'Signing In...' : cfg.buttonLabel}</span>
          </button>
        </form>

        <div className="auth-footer">
          {cfg.registerLink && (
            <p>
              New to SkillConnect?{' '}
              <Link to={cfg.registerLink} className="font-semibold">
                {cfg.registerLabel}
              </Link>
            </p>
          )}
          <div className="flex justify-between gap-2 mt-3 text-xs" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            {role !== 'CUSTOMER' && <Link to="/login/customer">Customer Login</Link>}
            {role !== 'MECHANIC' && <Link to="/login/mechanic">Mechanic Login</Link>}
            {role !== 'ADMIN' && <Link to="/login/admin">Admin Login</Link>}
          </div>
        </div>
      </div>
    </div>
  );
}
