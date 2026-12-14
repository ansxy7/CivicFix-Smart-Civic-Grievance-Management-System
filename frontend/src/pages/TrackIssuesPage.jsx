import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ClipboardList, PlusCircle, RotateCcw } from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import IssueCard from '../components/IssueCard';
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from '../constants/issues';
import './Dashboard.css';

export default function TrackIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    status: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchIssues = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (activeFilters.search.trim()) params.search = activeFilters.search.trim();
      if (activeFilters.category) params.category = activeFilters.category;
      if (activeFilters.status) params.status = activeFilters.status;

      const { data } = await api.get('/issues/my', { params });
      setIssues(data.issues || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch your complaints.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIssues(filters);
  }, [fetchIssues, filters.category, filters.status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchIssues(filters);
  };

  const handleReset = () => {
    const cleared = { search: '', category: '', status: '' };
    setFilters(cleared);
    fetchIssues(cleared);
  };

  return (
    <Layout
      title="Track Your Issues"
      subtitle="Search, filter, and inspect live status updates for every complaint you filed."
    >
      <section className="card filter-bar">
        <search>
          <form onSubmit={handleSearchSubmit} className="filter-bar__grid">
            <div className="filter-bar__field">
              <label htmlFor="track-search">Search title or location</label>
              <input
                id="track-search"
                type="search"
                className="form-control"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search complaints..."
              />
            </div>

            <div className="filter-bar__field">
              <label htmlFor="track-category">Category</label>
              <select
                id="track-category"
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
              <label htmlFor="track-status">Status</label>
              <select
                id="track-status"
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
                Search
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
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
          <span>Loading complaints...</span>
        </div>
      ) : issues.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state__icon" aria-hidden="true">
            <ClipboardList size={26} />
          </div>
          <h3>No matching complaints found</h3>
          <p>
            Adjust your filters or submit a new civic complaint to track its progress here.
          </p>
          <Link to="/report" className="btn btn-primary">
            <PlusCircle size={18} aria-hidden="true" />
            <span>Report an Issue</span>
          </Link>
        </div>
      ) : (
        <div className="issues-grid">
          {issues.map((issue) => (
            <IssueCard key={issue._id} issue={issue} linkTo={`/issues/${issue._id}`} />
          ))}
        </div>
      )}
    </Layout>
  );
}
