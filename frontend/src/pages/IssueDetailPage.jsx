import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Tag } from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../constants/issues';
import './Dashboard.css';

export default function IssueDetailPage() {
  const { id } = useParams();
  const location = useLocation();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [updating, setUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');
  const [updateError, setUpdateError] = useState('');

  // Fetch complaint details
  const loadIssue = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const { data } = await api.get(`/issues/${id}`);
      setIssue(data.issue);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load complaint details.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  // Simulate complaint status progression
  const handleSimulateStatus = async () => {
    if (!issue || updating || issue.status === 'Resolved') return;

    setUpdateError('');
    setUpdateMsg('');
    setUpdating(true);

    try {
      const { data } = await api.patch(
        `/issues/${id}/simulate-status`
      );

      setIssue(data.issue);

      setUpdateMsg(
        data.message || 'Complaint status updated successfully.'
      );
    } catch (err) {
      setUpdateError(
        err.response?.data?.message ||
        'Unable to simulate status update.'
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Layout
      title="Complaint Details"
      subtitle="View your civic complaint and track its progress."
    >
      {/* Back Button */}
      <div style={{ marginBottom: '1rem' }}>
        <Link
          to="/track"
          className="btn btn-secondary btn-sm"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Track Issues</span>
        </Link>
      </div>

      {/* Submission Success Message */}
      {location.state?.justCreated && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>
            Your civic issue has been submitted successfully.
          </span>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div
          className="page-loader"
          role="status"
          aria-live="polite"
        >
          <div className="spinner" aria-hidden="true" />
          <span>Loading complaint details...</span>
        </div>

      ) : error ? (

        /* Error State */
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>

      ) : issue ? (

        /* Complaint Details */
        <div className="detail-grid">

          {/* Left Side: Complaint Information */}
          <article className="card detail-card">

            <div className="detail-header">
              <span className="issue-category-tag">
                <Tag size={14} aria-hidden="true" />
                {issue.category}
              </span>

              <StatusBadge status={issue.status} />
            </div>

            <h2 className="detail-title">
              {issue.title}
            </h2>

            {/* Complaint Metadata */}
            <div className="detail-meta-grid">

              <div className="detail-meta-item">
                <span>Location</span>
                <strong>{issue.location}</strong>
              </div>

              <div className="detail-meta-item">
                <span>Reported On</span>
                <strong>
                  {formatDateTime(issue.createdAt)}
                </strong>
              </div>

              <div className="detail-meta-item">
                <span>Reported By</span>
                <strong>
                  {issue.reportedBy?.name || 'Citizen'}
                </strong>
              </div>

              <div className="detail-meta-item">
                <span>Locality / Ward</span>
                <strong>
                  {issue.reportedBy?.locality || 'Not specified'}
                </strong>
              </div>

            </div>

            {/* Description */}
            <div className="detail-description">
              <h2>Description</h2>
              <p>{issue.description}</p>
            </div>

            {/* Uploaded Evidence Image */}
            {issue.imageUrl && (
              <div className="detail-image-box">
                <img
                  src={issue.imageUrl}
                  alt={`Evidence for ${issue.title}`}
                />
              </div>
            )}

          </article>

          {/* Right Side */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}
          >

            {/* Complaint Status Simulation */}
            <section className="card timeline-card">

              <h2>Complaint Status Simulation</h2>

              <p
                style={{
                  marginTop: '0.75rem',
                  color: '#64748b'
                }}
              >
                Simulate complaint progress to see how your
                reported issue moves through different stages.
              </p>

              {/* Error Message */}
              {updateError && (
                <div
                  className="alert alert-error"
                  role="alert"
                  style={{ marginTop: '1rem' }}
                >
                  <AlertCircle size={18} />
                  <span>{updateError}</span>
                </div>
              )}

              {/* Success Message */}
              {updateMsg && (
                <div
                  className="alert alert-success"
                  role="status"
                  style={{ marginTop: '1rem' }}
                >
                  <CheckCircle2 size={18} />
                  <span>{updateMsg}</span>
                </div>
              )}

              {/* Simulation Button */}
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: '1rem' }}
                onClick={handleSimulateStatus}
                disabled={
                  updating || issue.status === 'Resolved'
                }
              >
                {updating
                  ? 'Updating...'
                  : issue.status === 'Pending'
                    ? 'Simulate: Start Progress'
                    : issue.status === 'In Progress'
                      ? 'Simulate: Resolve Complaint'
                      : 'Complaint Resolved'}
              </button>

              {issue.status === 'Resolved' && (
                <p
                  style={{
                    marginTop: '0.75rem',
                    color: '#16a34a'
                  }}
                >
                  This complaint has been successfully resolved.
                </p>
              )}

            </section>

            {/* Status History */}
            <section className="card timeline-card">

              <h2>Status Updates</h2>

              {issue.statusHistory?.length > 0 ? (

                <ol className="timeline-list">

                  {[...issue.statusHistory]
                    .reverse()
                    .map((entry) => (

                      <li
                        key={
                          entry._id ||
                          `${entry.status}-${entry.updatedAt}`
                        }
                        className="timeline-item"
                      >

                        <span
                          className="timeline-item__dot"
                          aria-hidden="true"
                        />

                        <div className="timeline-item__top">

                          <StatusBadge status={entry.status} />

                          <time
                            className="timeline-item__date"
                            dateTime={entry.updatedAt}
                          >
                            {formatDateTime(entry.updatedAt)}
                          </time>

                        </div>

                        <p className="timeline-item__note">
                          {entry.note ||
                            `Status set to ${entry.status}.`}
                        </p>

                        <span className="timeline-item__author">
                          Updated by {entry.updatedBy?.name || 'System'}
                        </span>

                      </li>

                    ))}

                </ol>

              ) : (

                <p>No status updates available yet.</p>

              )}

            </section>

          </div>

        </div>

      ) : null}

    </Layout>
  );
}