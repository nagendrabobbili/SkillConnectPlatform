import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';

export default function PortalLayout({ roleLabel, navItems, darkSidebar = false, brandTo = '/' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  const initials = (user?.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div className="portal-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`portal-sidebar ${darkSidebar ? 'dark' : ''} ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <BrandLogo to={brandTo} light={darkSidebar} />
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ color: darkSidebar ? '#fff' : undefined, borderColor: darkSidebar ? 'rgba(255,255,255,0.2)' : undefined }}
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <span className="sidebar-role-tag">{roleLabel}</span>

        <nav className="sidebar-nav" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className={`btn btn-block ${darkSidebar ? 'btn-accent' : 'btn-secondary'}`}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <span className="text-sm font-medium text-muted">{roleLabel}</span>
          </div>

          <div className="user-chip">
            <span className="user-avatar" aria-hidden="true">{initials}</span>
            <span>{user?.fullName}</span>
          </div>
        </header>

        <main className="portal-content">
          <div key={location.pathname} className="page-transition-stage">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
