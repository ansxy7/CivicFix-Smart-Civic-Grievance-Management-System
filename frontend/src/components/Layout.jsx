import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout({ title, subtitle, children }) {
  const { user, isAdmin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    ...(isAdmin
      ? [{ to: '/admin', label: 'Admin Console', icon: ShieldAlert }]
      : []),
    { to: '/dashboard', label: isAdmin ? 'My Dashboard' : 'Dashboard', icon: LayoutDashboard },
    { to: '/report', label: 'Report Issue', icon: PlusCircle },
    { to: '/track', label: 'Track Issues', icon: ClipboardList },
  ];

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div className="app-shell">
      {sidebarOpen ? (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside className={`app-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Workspace navigation">
        <div className="app-sidebar__header">
          <Link to="/" className="brand-mark brand-mark--light" onClick={() => setSidebarOpen(false)}>
            <span className="brand-mark__icon" aria-hidden="true">
              <Building2 size={20} />
            </span>
            <span className="brand-mark__text">
              Civic<span>Fix</span>
            </span>
          </Link>
          <button
            type="button"
            className="app-sidebar__close"
            aria-label="Close navigation drawer"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="app-sidebar__nav">
          <span className="app-sidebar__section-label">Navigation</span>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `app-sidebar__link ${isActive ? 'is-active' : ''}`
              }
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="app-sidebar__footer">
          <div className="sidebar-user">
            <div className="sidebar-user__avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="sidebar-user__meta">
              <div className="sidebar-user__name">{user?.name}</div>
              <div className="sidebar-user__role">
                {isAdmin ? 'Municipal Admin' : user?.locality || 'Citizen Account'}
              </div>
            </div>
          </div>

          <button type="button" className="app-sidebar__logout" onClick={handleLogout}>
            <LogOut size={17} aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="app-topbar__left">
            <button
              type="button"
              className="app-topbar__menu-btn"
              aria-label="Open navigation drawer"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="app-topbar__title">{title}</h1>
              {subtitle ? <p className="app-topbar__subtitle">{subtitle}</p> : null}
            </div>
          </div>

          <div className="app-topbar__right">
            <span className={`role-pill ${isAdmin ? 'role-pill--admin' : ''}`}>
              {isAdmin ? 'Admin' : 'Citizen'}
            </span>
            <Link to="/report" className="btn btn-primary btn-sm">
              <PlusCircle size={16} aria-hidden="true" />
              <span>Report Issue</span>
            </Link>
          </div>
        </header>

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
