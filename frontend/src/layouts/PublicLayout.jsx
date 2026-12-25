import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import AmbientBackground from '../components/AmbientBackground';
import { useAuth } from '../hooks/useAuth';

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user, dashboardPath, logout } = useAuth();
  const location = useLocation();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <AmbientBackground />
      <div className="app-foreground" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="public-header">
        <div className="container public-header-inner">
          <BrandLogo to="/" />

          <nav className="public-nav" aria-label="Primary navigation">
            <NavLink to="/" end className={({ isActive }) => `public-nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <a href="/#services" className="public-nav-link">
              Vehicle Categories
            </a>
            <a href="/#how-it-works" className="public-nav-link">
              How It Works
            </a>
            <a href="/#why-skillconnect" className="public-nav-link">
              Why SkillConnect
            </a>
          </nav>

          <div className="public-actions">
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath} className="btn btn-primary btn-sm">
                  Go to Dashboard
                </Link>
                <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login/customer" className="btn btn-ghost btn-sm">
                  Customer Login
                </Link>
                <Link to="/login/mechanic" className="btn btn-secondary btn-sm">
                  Mechanic Portal
                </Link>
                <Link to="/register/customer" className="btn btn-accent btn-sm">
                  Find a Mechanic
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className={`mobile-nav-drawer ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className="sidebar-link" onClick={() => setMenuOpen(false)}>Home</Link>
          <a href="/#services" className="sidebar-link" onClick={() => setMenuOpen(false)}>Vehicle Categories</a>
          <a href="/#how-it-works" className="sidebar-link" onClick={() => setMenuOpen(false)}>How It Works</a>
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="btn btn-primary btn-block mt-2" onClick={() => setMenuOpen(false)}>
                Go to Dashboard ({user.role.toLowerCase()})
              </Link>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={() => { logout(); setMenuOpen(false); }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login/customer" className="btn btn-secondary btn-block mt-2" onClick={() => setMenuOpen(false)}>
                Customer Login
              </Link>
              <Link to="/login/mechanic" className="btn btn-secondary btn-block" onClick={() => setMenuOpen(false)}>
                Mechanic Portal
              </Link>
              <Link to="/register/customer" className="btn btn-accent btn-block" onClick={() => setMenuOpen(false)}>
                Find a Mechanic
              </Link>
            </>
          )}
        </div>
      </header>

      <main style={{ flex: 1 }}>
        <div key={location.pathname} className="page-transition-stage">
          <Outlet />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <BrandLogo to="/" light />
              <p className="text-sm mt-3" style={{ color: '#cbd5e1', maxWidth: 320 }}>
                Connecting two-wheeler and four-wheeler owners with verified mechanics for
                home and workshop vehicle servicing.
              </p>
            </div>

            <div>
              <div className="footer-heading">Customers</div>
              <ul className="footer-links">
                <li><Link to="/register/customer">Create Customer Account</Link></li>
                <li><Link to="/login/customer">Customer Login</Link></li>
                <li><Link to="/customer/vehicles/select">Find Mechanics</Link></li>
              </ul>
            </div>

            <div>
              <div className="footer-heading">Mechanics</div>
              <ul className="footer-links">
                <li><Link to="/register/mechanic">Join as a Mechanic</Link></li>
                <li><Link to="/login/mechanic">Mechanic Login</Link></li>
              </ul>
            </div>

            <div>
              <div className="footer-heading">Platform</div>
              <ul className="footer-links">
                <li><a href="/#services">Vehicle Categories</a></li>
                <li><a href="/#how-it-works">How It Works</a></li>
                <li><Link to="/login/admin">Admin Portal</Link></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>&copy; {new Date().getFullYear()} SkillConnect. All rights reserved.</span>
            <span>Two Wheeler &amp; Four Wheeler Service Platform</span>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
