import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, FileText, PlusCircle, Wrench } from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import IssueCard from '../components/IssueCard';
import { ISSUE_STATUSES } from '../constants/issues';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

export default function UserDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadMyIssues = async () => {
      try {
        const { data } = await api.get('/issues/my');
        if (!active) return;
        setIssues(data.issues || []);
        setStats(data.stats || { total: 0, pending: 0, inProgress: 0, resolved: 0 });
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load your reported issues.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMyIssues();
    return () => {
      active = false;
    };
  }, []);

  const filteredIssues = useMemo(() => {
    if (statusFilter === 'All') return issues;
    return issues.filter((issue) => issue.status === statusFilter);
  }, [issues, statusFilter]);

  return (
    <Layout
      title={`Welcome back, ${user?.name || 'Citizen'}`}
      subtitle="Overview of your neighborhood issue submissions and resolution status."
    >
      <section className="stats-grid" aria-label="Complaint summary metrics">
        <StatCard
          label="Total Reported"
          value={stats.total}
          icon={FileText}
          tone="navy"
          helper="All submitted complaints"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          icon={Clock}
          tone="pending"
          helper="Awaiting municipal review"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={Wrench}
          tone="progress"
          helper="Assigned to field teams"
        />
        <StatCard
          label="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          tone="resolved"
          helper="Completed & verified"
        />
      </section>

      {error ? (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="section-bar">
        <h2>Your Reported Complaints</h2>
        <div className="filter-pills" role="group" aria-label="Filter complaints by status">
          {['All', ...ISSUE_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-pill ${statusFilter === status ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="page-loader" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading your complaints...</span>
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state__icon" aria-hidden="true">
            <FileText size={26} />
          </div>
          <h3>
            {issues.length === 0
              ? 'No civic issues reported yet'
              : `No ${statusFilter.toLowerCase()} complaints`}
          </h3>
          <p>
            {issues.length === 0
              ? 'Spot a pothole, broken streetlight, or water leak? Submit your first report to notify municipal teams.'
              : 'Try switching the status filter above or view all your submissions in Track Issues.'}
          </p>
          <Link to="/report" className="btn btn-primary">
            <PlusCircle size={18} aria-hidden="true" />
            <span>Report an Issue</span>
          </Link>
        </div>
      ) : (
        <div className="issues-grid">
          {filteredIssues.map((issue) => (
            <IssueCard key={issue._id} issue={issue} linkTo={`/issues/${issue._id}`} />
          ))}
        </div>
      )}
    </Layout>
  );
}
