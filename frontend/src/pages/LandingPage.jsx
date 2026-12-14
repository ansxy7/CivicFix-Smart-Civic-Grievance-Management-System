import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  Waves,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './LandingPage.css';

const FEATURES = [
  {
    icon: Camera,
    title: 'Photo-Backed Reporting',
    description:
      'Attach clear street photos, exact landmarks, and issue categories so municipal crews arrive prepared.',
  },
  {
    icon: ClipboardCheck,
    title: 'Live Status Timeline',
    description:
      'Follow every complaint from submission through inspection and active repair to final resolution.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Admin Workflow',
    description:
      'Municipal administrators filter issues by category and status, dispatch teams, and post official updates.',
  },
  {
    icon: MapPin,
    title: 'Localized Accountability',
    description:
      'Track neighborhood patterns across wards and keep public infrastructure maintenance transparent.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Report the Issue',
    description:
      'Sign in, select the civic category, describe the location, and upload a photo of the problem in under a minute.',
  },
  {
    step: '02',
    title: 'Municipal Review',
    description:
      'Administrators inspect the submission, prioritize repairs, and update the ticket status to In Progress.',
  },
  {
    step: '03',
    title: 'Track Until Resolved',
    description:
      'Receive transparent status history updates with timestamps and official notes until the issue is resolved.',
  },
];

const CATEGORIES = [
  { icon: TriangleAlert, name: 'Potholes & Road Damage', tag: 'Pothole' },
  { icon: Trash2, name: 'Garbage Accumulation', tag: 'Sanitation' },
  { icon: Lightbulb, name: 'Broken Streetlights', tag: 'Lighting' },
  { icon: Droplets, name: 'Water Leakage', tag: 'Supply' },
  { icon: Waves, name: 'Drainage & Flooding', tag: 'Drainage' },
];

export default function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="landing-page">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-eyebrow">Civic Issue Reporting &amp; Resolution Platform</div>
              <h1 className="hero-title">
                Report neighborhood problems. Track municipal fixes with clarity.
              </h1>
              <p className="hero-subtitle">
                CivicFix connects residents directly with city maintenance teams to resolve potholes,
                overflowing waste, broken streetlights, water leaks, and blocked drainage faster.
              </p>

              <div className="hero-cta">
                {isAuthenticated ? (
                  <>
                    <Link
                      to={isAdmin ? '/admin' : '/dashboard'}
                      className="btn btn-primary btn-lg"
                    >
                      <span>Open {isAdmin ? 'Admin Console' : 'My Dashboard'}</span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link to="/report" className="btn btn-secondary btn-lg">
                      Report an Issue
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-primary btn-lg">
                      <span>Get Started — Register</span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link to="/login" className="btn btn-secondary btn-lg">
                      Log in to Account
                    </Link>
                  </>
                )}
              </div>

              <div className="hero-trust">
                <span>
                  <CheckCircle2 size={16} aria-hidden="true" /> Photo evidence support
                </span>
                <span>
                  <CheckCircle2 size={16} aria-hidden="true" /> Transparent status history
                </span>
                <span>
                  <CheckCircle2 size={16} aria-hidden="true" /> Role-based admin triage
                </span>
              </div>
            </div>

            <div className="hero-preview" aria-label="CivicFix workflow preview">
              <div className="preview-window">
                <div className="preview-window__bar">
                  <span className="preview-dot" />
                  <span className="preview-dot" />
                  <span className="preview-dot" />
                  <span className="preview-window__label">CivicFix Live Tracker</span>
                </div>
                <div className="preview-window__body">
                  <div className="preview-stat-row">
                    <div className="preview-mini-stat">
                      <span>Pending</span>
                      <strong>12</strong>
                    </div>
                    <div className="preview-mini-stat">
                      <span>In Progress</span>
                      <strong>8</strong>
                    </div>
                    <div className="preview-mini-stat preview-mini-stat--green">
                      <span>Resolved</span>
                      <strong>47</strong>
                    </div>
                  </div>

                  <div className="preview-ticket">
                    <div className="preview-ticket__top">
                      <span className="preview-tag">Pothole</span>
                      <span className="status-badge status-badge--in-progress">In Progress</span>
                    </div>
                    <h3>Deep pothole near Maple Ave &amp; 4th St</h3>
                    <p>Road crew dispatched with cold-patch unit; scheduled completion today.</p>
                  </div>

                  <div className="preview-ticket">
                    <div className="preview-ticket__top">
                      <span className="preview-tag">Broken Streetlight</span>
                      <span className="status-badge status-badge--resolved">Resolved</span>
                    </div>
                    <h3>Non-functioning lamp post at Oak Park entrance</h3>
                    <p>LED fixture replaced and tested by municipal electrical unit.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="categories-strip">
          <div className="container">
            <p className="categories-strip__label">Issues you can report on CivicFix</p>
            <div className="categories-grid">
              {CATEGORIES.map(({ icon: Icon, name, tag }) => (
                <div key={tag} className="category-pill-card">
                  <span className="category-pill-card__icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div>
                    <div className="category-pill-card__name">{name}</div>
                    <div className="category-pill-card__tag">{tag}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="landing-section">
          <div className="container">
            <div className="section-heading">
              <span className="section-eyebrow">Platform Capabilities</span>
              <h2>Built for responsive, accountable civic maintenance</h2>
              <p>
                Every report is structured, stored securely, and routed into a clear resolution
                pipeline for both citizens and municipal staff.
              </p>
            </div>

            <div className="features-grid">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <article key={title} className="card feature-card">
                  <div className="feature-card__icon" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="landing-section landing-section--alt">
          <div className="container">
            <div className="section-heading">
              <span className="section-eyebrow">How It Works</span>
              <h2>From street observation to verified resolution</h2>
            </div>

            <div className="steps-grid">
              {STEPS.map(({ step, title, description }) => (
                <article key={step} className="card step-card">
                  <span className="step-card__num">{step}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>

            <div className="cta-banner">
              <div>
                <h3>Ready to improve your neighborhood?</h3>
                <p>Create a citizen account to submit and track civic complaints in minutes.</p>
              </div>
              <div className="cta-banner__actions">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Create Citizen Account
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="container landing-footer__inner">
          <div className="landing-footer__brand">
            <strong>CivicFix</strong> — Citizen Issue Reporting &amp; Municipal Management
          </div>
          <div className="landing-footer__links">
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
