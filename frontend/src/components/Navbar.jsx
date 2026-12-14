import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Building2, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === '/';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="public-navbar">
      <div className="container public-navbar__inner">
        <Link to="/" className="brand-mark" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark__icon" aria-hidden="true">
            <Building2 size={22} />
          </span>
          <span className="brand-mark__text">
            Civic<span>Fix</span>
          </span>
        </Link>

        <button
          type="button"
          className="public-navbar__toggle"
          aria-expanded={menuOpen}
          aria-controls="public-nav-menu"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav
          id="public-nav-menu"
          className={`public-navbar__nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Primary navigation"
        >
          {isLanding ? (
            <div className="public-navbar__links">
              <a href="#features" onClick={() => setMenuOpen(false)}>
                Features
              </a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
                How It Works
              </a>
              <a href="#categories" onClick={() => setMenuOpen(false)}>
                Issue Types
              </a>
            </div>
          ) : (
            <div className="public-navbar__links">
              <Link to="/" onClick={() => setMenuOpen(false)}>
                Home
              </Link>
            </div>
          )}

          <div className="public-navbar__actions">
            {isAuthenticated ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="btn btn-primary btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  {isAdmin ? 'Admin Console' : 'Dashboard'}
                </Link>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
