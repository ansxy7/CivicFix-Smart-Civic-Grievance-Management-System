import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, UserPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const { register, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    locality: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        locality: form.locality.trim(),
        password: form.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar />
      <main className="auth-main">
        <div className="card auth-card">
          <div className="auth-card__header">
            <h1 id="register-heading">Create your CivicFix account</h1>
            <p>Report local infrastructure problems and monitor resolution updates.</p>
          </div>

          {error ? (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} aria-labelledby="register-heading" noValidate>
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Full name <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                className="form-control"
                autoComplete="name"
                enterKeyHint="next"
                required
                minLength={2}
                maxLength={80}
                value={form.name}
                onChange={handleChange}
                placeholder="e.g., Priya Sharma"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email address <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-control"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="locality" className="form-label">
                Neighborhood / Ward (optional)
              </label>
              <input
                id="locality"
                name="locality"
                type="text"
                className="form-control"
                enterKeyHint="next"
                maxLength={120}
                value={form.locality}
                onChange={handleChange}
                placeholder="e.g., Ward 14, Maple District"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <span id="password-hint" className="form-hint">
                Must be at least 6 characters long.
              </span>
              <div className="password-field">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  autoComplete="new-password"
                  enterKeyHint="done"
                  aria-describedby="password-hint"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={submitting}>
              <UserPlus size={18} aria-hidden="true" />
              <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
            </button>
          </form>

          <p className="auth-card__footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
