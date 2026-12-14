import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  RotateCcw,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { ISSUE_CATEGORIES, ISSUE_STATUSES, formatShortDate } from '../constants/issues';
import './Dashboard.css';

export default function AdminDashboard() {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    status: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status update modal state
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [modalStatus, setModalStatus] = useState('Pending');
  const [modalNote, setModalNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchAllIssues = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (activeFilters.search.trim()) params.search = activeFilters.search.trim();
      if (activeFilters.category) params.category = activeFilters.category;
      if (activeFilters.status) params.status = activeFilters.status;

      const { data } = await api.get('/issues', { params });
      setIssues(data.issues || []);
      setStats(data.stats || { total: 0, pending: 0, inProgress: 0, resolved: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load reported civic issues.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllIssues(filters);
  }, [fetchAllIssues, filters.category, filters.status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAllIssues(filters);
  };

  const handleResetFilters = () => {
    const cleared = { search: '', category: '', status: '' };
    setFilters(cleared);
    fetchAllIssues(cleared);
  };

  const openStatusModal = (issue) => {
    setSelectedIssue(issue);
    setModalStatus(issue.status);
    setModalNote('');
    setModalError('');
  };

  const closeStatusModal = () => {
    if (saving) return;
    setSelectedIssue(null);
    setModalError('');
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedIssue) return;

    setSaving(true);
    setModalError('');
    try {
      await api.patch(`/issues/${selectedIssue._id}/status`, {
        status: modalStatus,
        note: modalNote.trim(),
      });
      setSelectedIssue(null);
      await fetchAllIssues(filters);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Unable to update issue status.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout
      title="Admin Management Console"
      subtitle="Review all citizen complaints, filter by category or status, and publish official updates."
    >
      <section className="stats-grid" aria-label="Citywide complaint statistics">
        <StatCard
          label="Total Issues"
          value={stats.total}
          icon={FileText}
          tone="navy"
          helper="All citizen reports"
        />
        <StatCard
          label="Pending Review"
          value={stats.pending}
          icon={Clock}
          tone="pending"
          helper="Needs triage"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={Wrench}
          tone="progress"
          helper="Crews dispatched"
        />
        <StatCard
          label="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          tone="resolved"
          helper="Closed complaints"
        />
      </section>

      <section className="card filter-bar">
        <search>
          <form onSubmit={handleSearchSubmit} className="filter-bar__grid">
            <div className="filter-bar__field">
              <label htmlFor="admin-search">Search title, description, or location</label>
              <input
                id="admin-search"
                type="search"
                className="form-control"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search all complaints..."
              />
            </div>

            <div className="filter-bar__field">
              <label htmlFor="admin-category">Filter by category</label>
              <select
                id="admin-category"
                className="form-control"
                value={filters.category}
                onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
              >
                <option value="">All Categories</option>
                {ISSUE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-bar__field">
              <label htmlFor="admin-status">Filter by status</label>
              <select
                id="admin-status"
                className="form-control"
                value={filters.status}
                onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
              >
                <option value="">All Statuses</option>
                {ISSUE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary">
                Apply
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetFilters}
                title="Reset filters"
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
            </div>
          </form>
        </search>
      </section>

      {error ? (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="page-loader" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading all reported issues...</span>
        </div>
      ) : issues.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state__icon" aria-hidden="true">
            <ShieldAlert size={26} />
          </div>
          <h3>No complaints match these filters</h3>
          <p>Try clearing the category or status filter to inspect all citizen submissions.</p>
          <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="card admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Issue &amp; Location</th>
                <th>Category</th>
                <th>Reporter</th>
                <th>Status</th>
                <th>Reported</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => (
                <tr key={issue._id}>
                  <td>
                    <div className="admin-issue-cell">
                      {issue.imageUrl ? (
                        <img
                          src={issue.imageUrl}
                          alt=""
                          className="admin-issue-thumb"
                          loading="lazy"
                        />
                      ) : null}
                      <div>
                        <div className="admin-issue-title">{issue.title}</div>
                        <div className="admin-issue-loc">{issue.location}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="issue-category-tag">{issue.category}</span>
                  </td>
                  <td>
                    <div>{issue.reportedBy?.name || 'Citizen'}</div>
                    <div className="admin-issue-loc">{issue.reportedBy?.email}</div>
                  </td>
                  <td>
                    <StatusBadge status={issue.status} />
                  </td>
                  <td>{formatShortDate(issue.createdAt)}</td>
                  <td>
                    <div className="admin-actions">
                      <Link to={`/issues/${issue._id}`} className="btn btn-secondary btn-sm">
                        <Eye size={14} aria-hidden="true" />
                        <span>Details</span>
                      </Link>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openStatusModal(issue)}
                      >
                        Update Status
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {selectedIssue ? (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-status-heading"
        >
          <div className="card modal-card">
            <div className="modal-header">
              <h2 id="modal-status-heading">Update Complaint Status</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-label="Close modal"
                onClick={closeStatusModal}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ margin: '0 0 1rem', color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
              <strong>{selectedIssue.title}</strong> — {selectedIssue.location}
            </p>

            {modalError ? (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{modalError}</span>
              </div>
            ) : null}

            <form onSubmit={handleUpdateSubmit}>
              <div className="form-group">
                <label htmlFor="modal-status-select" className="form-label">
                  Status
                </label>
                <select
                  id="modal-status-select"
                  className="form-control"
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                >
                  {ISSUE_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modal-status-note" className="form-label">
                  Update Note (optional)
                </label>
                <textarea
                  id="modal-status-note"
                  className="form-control"
                  style={{ minHeight: '96px' }}
                  maxLength={500}
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  placeholder="Provide inspection findings, assigned department, or completion summary..."
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeStatusModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Updating...' : 'Save Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </Layout>
  );
}
